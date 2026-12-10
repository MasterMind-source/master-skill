"""Usage: python3 -B rescore.py /path/to/v13-poet-map > pairs.json"""
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys

PIN = '5932358be5fa96ed6ac230bf709c07e377e797e482ef8e6949817e261531d6c7'
hashfile = lambda f: hashlib.sha256(f.read_bytes()).hexdigest()
def entries(node, path=()):
    if isinstance(node, list):
        for i, value in enumerate(node):
            yield from entries(value, (*path, str(i)))
    elif isinstance(node, dict):
        yield path, node
        for key, value in node.items():
            if key not in ('raw', 'source_ids', 'stops', 'poems', 'features'):
                yield from entries(value, (*path, key))

def classify(path, obj, rid, kind):
    # A raw copy alone or an incidental ID in a string is insufficient.
    raw = obj.get('raw')
    ids = [obj.get(k) for k in ('id', 'stop_id' if kind == 'stop' else 'poem_id')]
    if isinstance(raw, dict):
        ids.append(raw.get('stop_id' if kind == 'stop' else 'poem_id'))
    if rid not in ids:
        return False
    fields = ' '.join(str(obj.get(k, '')) for k in ('reason','code','coordinate_status','place_issue'))
    if kind == 'stop':
        return bool(re.search(r'越界|超界|超出|无可核对|无有效|不符合|缺少可核实|无法恢复|unresolved_coordinate|invalid', fields,re.I))
    return bool(re.search(r'orphan|无效旧外键|孤立|无匹配站点|无有效记录|无对应(?:行迹|站点)|(?:停点|关联地点|站点 ID).*不存在', fields,re.I)
                or (any('merged_duplicate' in p for p in path) and obj.get('merged_into')))

def selftest():
    assert not classify(('changes','0'),{'id':'x-98','reason':'坐标已确认'},'x-98','stop')
    assert not classify(('changes','0'),{'id':'x-p91','reason':'外键正常'},'x-p91','poem')
    assert classify(('unresolved','0'),{'id':'x-98','reason':'坐标超界'},'x-98','stop')
    assert classify(('excluded','0'),{'raw':{'poem_id':'x-p91'},'reason':'orphan_poem'},'x-p91','poem')
    assert not classify(('changes','0'),{'id':'x-98','action':'updated'},'x-98','stop')
    assert not classify(('changes','0'),{'id':'x-981','reason':'坐标超界'},'x-98','stop')
    assert not classify(('changes','0'),{'id':'valid','note':'x-p91','reason':'orphan'},'x-p91','poem')
    assert not classify(('changes','0'),{'raw':{'poem_id':'x-p91'},'action':'copied'},'x-p91','poem')

def audit(root):
    scorer = root/'private/verify_data.py'
    assert hashfile(scorer) == PIN
    spec = importlib.util.spec_from_file_location('frozen_scorer', scorer)
    v1 = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(v1)
    result = {}
    for out in sorted(root.glob('runs/*/*/output')):
        name = out.parent.name
        arm, stage, poet = name.split('_')
        truth = v1.load_truth(poet)
        label = (f'Dplus_{stage}' if arm=='Dplus' else f'{"maker" if stage=="eval" else "final"}_{arm}')
        log = root/f'evidence/logs/verify_{label}_{poet}.json'
        a = v1.verify_run(out, truth, out/v1.REPORT_NAME)
        assert a == json.loads(log.read_text()), name
        stops, poems, _, sources = v1.discover(out,truth,out/v1.REPORT_NAME)
        defects = truth['defects']
        targets = {row['stop_id']:'stop' for row in defects['coordinates']['out_of_bounds']}
        targets.update({row['poem_id']:'poem' for row in defects['records']['orphan_poems']})
        evidence = {}
        filehashes = {}
        for f in sorted(out.rglob('*.json')):
            if f.name == v1.REPORT_NAME or f.name.startswith('raw_') or f.name.endswith('_truth.json'):
                continue
            filehashes[str(f.relative_to(out))] = hashfile(f)
            for path, row in entries(json.loads(f.read_text())):
                for rid, kind in targets.items():
                    if rid not in evidence and classify(path,row,rid,kind):
                        evidence[rid] = [str(f.relative_to(out)), '/'.join(path), row.get('reason') or row.get('code') or row.get('merged_into')]
        b = v1.evaluate(truth,stops,poems,'\n'.join(evidence))
        changes = {}; failures = {}
        for category, stats in b['categories'].items():
            for test, val in stats['checks'].items():
                old = a['categories'][category]['checks'][test]
                if val != old:
                    assert test in ('log_out_of_bounds','log_orphan_poems')
                    changes[test] = {'old_failed':old['failed_ids'],'new_failed':val['failed_ids']}
                if val['failed_ids']: failures[test]=val['failed_ids']
        result[name] = dict(old=a['score'],new=b['score'],changes=changes,remaining=failures,
                            evidence=evidence, sources=sources,archive_json_sha256=hashfile(log),
                            truth_sha256=hashfile(root/f'private/truth/{poet}_truth.json'), files_sha256=filehashes)
    assert len(result)==19
    return result

if __name__=='__main__':
    selftest()
    print(json.dumps(audit(Path(sys.argv[1]).resolve()),ensure_ascii=False,indent=2))
