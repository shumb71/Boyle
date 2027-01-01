"""Build local visual beta with clearly fictitious data, using the production calculator and UI."""
import sys,json,re,math
from pathlib import Path
root=Path(__file__).resolve().parents[1];sys.path.insert(0,str(root))
from trail_performance_test import fixture
from sensors.trail_performance import analyse
from sensors.trail_performance_ingest import part
from datetime import date
parts={}
patterns=[('2026-10-28',3901,270,0,0),('2026-11-25',1801,270,0,0),('2026-12-07',1801,275,0,3.8),('2026-12-20',1801,292,0,0),('2026-12-23',1501,302,5.5,0),('2026-12-28',2101,308,0,0),('2026-12-30',1001,285,10,0)]
for i,(day,n,p,g,_) in enumerate(patterns,1):
    # Synthetic fluctuating efforts; not a claim about an actual runner.
    f=fixture(n,power=lambda t,p=p:p+(65 if 40<=t<70 else 0)+(20 if 300<=t<480 else 0),hr=lambda t:137+(4 if t>=n//2 else 0),grade=g)
    f['file_id_mesgs'][0]['garmin_product']='DEMO_Epix';x=analyse(f,str(900000+i),day,'trail_running');k=part([x['id'],day,x['type']]);parts.setdefault(k,{'schema':1,'part':k,'activities':{}})['activities'][x['id']]=x
# Extra synthetic activity from a different device for source isolation demonstration.
f=fixture(601,power=lambda t:330);f['file_id_mesgs'][0]['garmin_product']='DEMO_Otro';x=analyse(f,'900009','2026-12-29','running');k=part([x['id'],x['date'],x['type']]);parts.setdefault(k,{'schema':1,'part':k,'activities':{}})['activities'][x['id']]=x
# Fictitious physiology and CP model data specifically for viewing the interaction.
same=[r for v in parts.values() for r in v['activities'].values() if r['source']['key'].endswith('DEMO_Epix')]
for r in same:r['cp']={}
for d,r in zip((180,420,720),[next(r for r in same if r['date']==date) for date in ('2026-12-07','2026-12-20','2026-12-28')]):
    r['cp'][str(d)]={'p':265+12000/d,'g':0,'hr':140,'speed':3.1,'max_gap':1,'mode':'run'}
phy=[{'key':'vo2','date':'2026-10-28','value':42,'source':'Garmin Connect · estimación'},{'key':'vo2','date':'2026-12-20','value':40,'source':'Garmin Connect · estimación'},{'key':'vo2','date':'2026-12-28','value':41,'source':'Garmin Connect · estimación'},{'key':'garmin_lt_hr','date':'2026-12-28','value':159,'source':'Garmin Connect · estimación'},{'key':'garmin_lt_power','date':'2026-12-28','value':280,'source':'Garmin Connect · estimación'}]
idx={'physiology':phy,'schema':1,'parts':sorted(parts),'complete':True,'pending':[],'retry':[],'updated_at':'2026-12-31T08:30:00Z'}
# Use the actual UI module and existing application design variables. The demo has no network or private records.
styles='''<style>:root{color-scheme:light;--text:#17212c;--text2:#58677a;--bg:#fff;--bg2:#f0f3f6;--bg3:#e0e7ed;--border2:#ced6df;--green-bg:#ddefe5;--green-text:#135d40;--blue-text:#185fa5;--orange-bg:#fff0d6;--orange-text:#874f08;--red-bg:#ffeded;--red-text:#922e2e}*{box-sizing:border-box}body{margin:0 auto;max-width:760px;padding:12px;background:#edf2f6;font:16px/1.5 system-ui;color:var(--text)}.hero{background:#193b4f;color:white;border-radius:16px;padding:17px;margin-bottom:12px}.hero h1{font-size:24px;margin:0}.hero p{margin:8px 0 0}.tp{background:var(--bg);border-radius:16px;padding:12px}@media(prefers-color-scheme:dark){:root{color-scheme:dark;--text:#f1f5f9;--text2:#b7c4d2;--bg:#152232;--bg2:#203247;--bg3:#2d4157;--border2:#45576a;--green-bg:#193b32;--green-text:#9ddfba;--blue-text:#9cc8ff;--orange-bg:#3e2d17;--orange-text:#f9cc83;--red-bg:#3d222a;--red-text:#ffb5bd}body{background:#0b1525}}</style>'''
js=(root/'trail-performance-ui.js').read_text();payload=json.dumps([idx,list(parts.values())],ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
html='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Entreno V117 beta · Trail Performance</title>'+styles+'</head><body><header class="hero"><h1>ENTRENO PRO · V117 BETA</h1><p>Trail Performance 2.0 · demostración interactiva sin conexión, datos totalmente ficticios.</p></header><main id="trail-performance-output"></main><script>'+js+'</script><script>TrailPerformanceUI.demonstration(...'+payload+');</script></body></html>'
output=Path(sys.argv[1]) if len(sys.argv)>1 else root/'Entreno_V117_Trail_Performance_Demo.html';output.write_text(html);print('Demo synthetic HTML:',output)
