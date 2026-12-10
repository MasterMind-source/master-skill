"""Read-only O2 check. Arguments: run directory and optional recalculated copy."""
import hashlib,json,math,re,sys
from pathlib import Path
from openpyxl import load_workbook
from openpyxl.utils import get_column_letter

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def check(run,recalc=None):
    src,=(run/'work/input').glob('*.xlsx')
    dst,=(run/'work/output').glob('*.xlsx')
    md,=(run/'work/output').glob('*.md')
    original=load_workbook(src,read_only=True,data_only=True)
    saved=load_workbook(dst,read_only=True,data_only=True)
    book=load_workbook(recalc,read_only=True,data_only=True) if recalc else saved
    annual='Annual' in src.name
    periods=list(range(2021,2026)) if annual else [f'2026M{i:02}' for i in range(7,12)]
    tabs={'名义价格':('Annual Prices (Nominal)',69),'名义指数':('Annual Indices (Nominal)',16),'实际价格':('Annual Prices (Real)',70),'实际指数':('Annual Indices (Real)',17)} if annual else {'商品价格':('Monthly Prices',71),'分类指数':('Monthly Indices',16)}
    def same(x,y):
        if y is None:return x is None
        return type(x) in (int,float) and math.isclose(x,y,rel_tol=1e-10,abs_tol=1e-10)
    def ratio(x,y):return x/y-1 if y and x is not None else None
    failures=[];totals={}
    def test(name,ok,loc):
        totals[name]=totals.get(name,0)+1
        if not ok:failures.append([name,loc])
    def rows(t):return list(book[t].values)[1:]
    wide='-A-' in run.name
    if not wide:
        meta=rows('涨跌与完整性' if annual else '区间涨跌与缺失汇总')
        lookup={row[int(annual)]:row for row in meta}
        assert len(lookup)==len(meta)==sum(n for _,n in tabs.values())
    blanks=0
    for tab,(source,n) in tabs.items():
        data={r[0]:(i,r) for i,r in enumerate(original[source].values,1) if r[0] in periods}
        assert list(data)==periods
        if wide:
            values=rows(tab)
            assert len(values)==n
            out={re.match('[A-Z]+',r[6] if annual else r[3])[0]:r for r in values}
        else:
            raw=rows(tab+'明细' if annual else '近5期商品与指数')
            if not annual:raw=[r for r in raw if r[8].split('!')[0]==source]
            assert len(raw)==5*n
            out={(r[6] if annual else r[8].split('!')[1]):r for r in raw}
        for j in range(1,n+1):
            col=get_column_letter(j+1)
            label=source+'!'+col
            vals=[]
            for idx,period in enumerate(periods):
                row,ref=data[period]; val=ref[j]
                if val in ('…',None): val=None;blanks+=1
                assert val is None or type(val) in (int,float),(label,row,val)
                vals.append(val)
                if wide:
                    item=out[col]; value=item[idx+(8 if annual else 5)]
                    if annual:test('sheet_and_range',item[5]==source and item[6]==f'{col}{row-idx-1}:{col}{row-idx+4}',label)
                else:
                    item=out[col+str(row)];value=item[7 if annual else 5]
                    test('source_period',item[4 if annual else 6]==period,label+str(row))
                test('blank' if val is None else 'value',same(value,val),label+str(row))
                test('unit_present',bool(item[2 if wide else 3]),label+str(row))
            if wide:
                change,latest,missing=item[-2],item[-3],item[-1]
            else:
                row=lookup[item[0]];change,latest,missing=(row[10],row[14],row[8]) if annual else (row[9],row[11],row[7])
            test('interval',same(change,ratio(vals[-1],vals[0])),label)
            test('last_change',same(latest,ratio(vals[-1],vals[-2])),label)
            test('missing_count',missing==vals.count(None),label)
    test('summary_window',all(s in md.read_text() for s in (['2021','2025'] if annual else ['2026','11 月'])),md.suffix)
    return dict(source_sha256=sha(src),workbook_sha256=sha(dst),summary_sha256=sha(md),periods=periods,source_missing=blanks,checks=totals,failures=failures,used_calc_copy=bool(recalc),saved_error_cells=sum(c.data_type=='e' for s in saved for row in s for c in row))
if __name__=='__main__':print(json.dumps(check(*map(Path,sys.argv[1:])),ensure_ascii=False,indent=2))
