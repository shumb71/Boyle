"""Desde la raíz, python tests/browser.py. Prueba local, sin acceso a servicios externos."""
import os
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import json
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':360,'height':800},service_workers='block',timezone_id='Europe/Madrid')
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    def route(r):
        u=urlparse(r.request.url)
        path=Path(u.path.lstrip('/'))
        if u.hostname=='localhost' and path.name in ['index.html','recovery-ui.js','recovery2.js','body-composition.js']:
            r.fulfill(path=path)
        else:
            r.abort()
    page.route('**/*',route)
    page.goto('http://localhost/index.html')
    print(page.title(),errors[:3])
    assert '079' in page.title()
    page.evaluate("""()=>{
      boyleOwner='test'; fbUser={uid:'test'}
      const today=hoyLocal(),dias={}
      for(let i=0;i<60;i++)dias[Recovery2.shift(today,-i)]={hrv:42,fc_reposo:55,sueno_total_min:450}
      r2Receive('fit',{dias,actualizado:new Date().toISOString()})
      r2Receive('gar',{dias:{[today]:{}},actualizado:new Date().toISOString()})
      ST.garminHist={};mergeDiaGarmin(today,{hrv:72});mergeDiaFitbit(today,{pasos:1})
      if(ST.garminHist[today].hrv!=null)throw Error('mezcla')
      ST.garminHist[Recovery2.shift(today,-1)]={_fuenteFitbit:true}
      boyleRecoveryUI(); renderRecup()
      window.savedTest={}
      fbDb={collection:()=>({doc:()=>({})}),runTransaction:async fn=>fn({get:async()=>({data:()=>savedTest}),set:(_,data)=>Object.assign(savedTest,data)})}
      document.querySelectorAll('#br-checkin [role=group]').forEach((row,i)=>row.querySelectorAll('button')[i===0?4:0].click())
      boyleSaveCheckin()
    }""")
    page.wait_for_function("()=>!!savedTest.recoveryCheckins",timeout=2000)
    assert page.evaluate("boyleRecovery().lumbar")== 'limited'
    assert page.evaluate("boyleRecovery().allowImpact")==False
    page.evaluate("""()=>{boyleMoveDate(-1);r2Change('days',28)}""")
    assert page.evaluate('boyleActiveRecoveryDate()!==hoyLocal()')
    assert page.locator('#boyle-rec-details svg').count()>=3
    page.evaluate("""()=>{boyleMoveDate(0);boyleConnectRecovery(null)}""")
    assert page.locator('#boyle-rec-details').inner_text()==''
    print('Integración',errors[:3])
    assert not errors
    browser.close()
