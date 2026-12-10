"""Use the historical C v4 grader on static final artifacts. Stdlib, Node, Chromium required."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
from zipfile import ZipFile

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

def now():
    return datetime.now(timezone.utc).isoformat()

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('archive', type=Path)
    parser.add_argument('result', type=Path)
    args=parser.parse_args()
    archive=args.archive.resolve()
    start=now()
    t=time.monotonic()
    result={'started_utc':start,'node':subprocess.check_output(['node','--version'],text=True).strip(),
            'browser':subprocess.check_output(['chromium-browser','--version'],text=True).strip(),
            'inputs':{}, 'independent':{}}
    harness=Path(__file__).with_name('replay.mjs').resolve()
    result['grader_sha256']=digest(harness)
    with tempfile.TemporaryDirectory() as folder:
        temp=Path(folder)
        for poet in ['sushi','libai']:
            old=archive/f'runs/evolver/C_final_{poet}/output'
            new=temp/'sites'/poet
            shutil.copytree(old,new)
            for p in sorted(old.iterdir()):
                if p.is_file(): result['inputs'][f'{poet}/{p.name}']=digest(p)
            report=temp/f'{poet}-truth.json'
            validator=archive/'private/verify_data.py'
            proc=subprocess.run(['python3',str(validator),'--poet',poet,'--output-dir',str(new),'--report',str(report)],capture_output=True,text=True)
            if proc.returncode not in (0,1): raise RuntimeError(proc.stderr)
            data=json.loads(report.read_text())
            expected=archive/f'evidence/logs/verify_final_C_{poet}.json'
            assert data==json.loads(expected.read_text())
            failed={k:{j:z['failed_ids'] for j,z in v['checks'].items() if not z['passed']} for k,v in data['categories'].items() if not v['passed']}
            result['independent'][poet]={'score':data['score'],'max':data['maximum_score'],'failed':failed,'archive_sha256':digest(expected),
                'verifier_sha256':digest(validator), 'truth_sha256':digest(archive/f'private/truth/{poet}_truth.json')}
        with ZipFile(archive/'frozen-skills.zip') as z: (temp/'cases.json').write_bytes(z.read('runs/evolver/C_v4_frozen/evals/evals.json'))
        result['cases_sha256']=digest(temp/'cases.json')
        subprocess.run(['node',str(harness)],cwd=temp,check=True,timeout=150)
        result['assertions']=json.loads((temp/'assertions.json').read_text())
    assert len(result['assertions'])==44
    result['counts']={poet:dict(Counter(r['status'] for r in result['assertions'] if r['poet']==poet)) for poet in ('sushi','libai')}
    result['ended_utc']=now()
    result['seconds']=round(time.monotonic()-t,3)
    args.result.write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
    print(result['counts'])
