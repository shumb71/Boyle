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
        if u.hostname=='localhost' and (path.name in ['index.html','activity-manager.js','activity-manager-ui.js','recovery-ui.js','recovery2.js','body-composition.js','energy-balance.js','warmup.js','warmup_catalog.json'] or (path.parent==Path('warmup-img') and path.suffix=='.webp')):
            r.fulfill(path=path)
        else:
            r.abort()
    page.route('**/*',route)
    page.goto('http://localhost/index.html')
    print(page.title(),errors[:3])
    assert '086-beta.2' in page.title()
    page.evaluate('Warmup.ready')
    page.evaluate("""()=>{
      boyleOwner='test'; fbUser={uid:'test'}
      const today=hoyLocal(),dias={}
      for(let i=0;i<60;i++)dias[Recovery2.shift(today,-i)]={hrv:42,fc_reposo:55,sueno_total_min:450}
      dias[Recovery2.shift(today,-1)].sueno_total_min=537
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
    page.evaluate("boyleGate(true);goTo('recup',null)")
    nav=page.locator('#boyle-rec-details .rv-nav')
    date=nav.locator('time')
    assert nav.evaluate('(n)=>getComputedStyle(n).position')=='static'
    assert page.evaluate('boyleReadCheckin(hoyLocal()).stiffness===4 && boyleReadCheckin(hoyLocal()).pain10===0')
    assert page.evaluate('boyleValidCheckin({timestamp:1,pain:2,stress:0,energy:3,fatigue:0})')
    today=page.evaluate('hoyLocal()')
    assert date.get_attribute('datetime')==today
    assert nav.locator('button').nth(1).is_disabled()
    panel=page.locator('#boyle-rec-details [data-br-panel=data]')
    panel.locator('summary').click(timeout=3000)
    nav.locator('button').first.click(timeout=3000)
    yesterday=page.evaluate("Recovery2.shift(hoyLocal(),-1)")
    assert date.inner_text()=='/'.join(reversed(yesterday.split('-')))
    assert 'Sueño · 8 h 57 min' in panel.inner_text()
    assert '+1 h 27 min' in panel.inner_text()
    assert page.evaluate('[null,0,59.9,-20.4].map(v=>r2Duration(v))')==['—','0 h 0 min','1 h 0 min','−0 h 20 min']
    nav.locator('button').nth(1).click(timeout=3000)
    assert date.get_attribute('datetime')==today
    nav.locator('button').first.click(timeout=3000)
    nav.get_by_text('Hoy',exact=True).click(timeout=3000)
    assert date.get_attribute('datetime')==today
    page.evaluate("""()=>{boyleMoveDate(-1);r2Change('days',28)}""")
    assert page.evaluate('boyleActiveRecoveryDate()!==hoyLocal()')
    assert page.locator('#boyle-rec-details svg').count()>=3
    page.evaluate("""()=>{
      ST.programaActivo='2026';ST.diasProg2026='3';ST.sem=1;ST.cicloAnclaje=null
      ST.planDia={[hoyLocal()]:'D1'}; ST.programaCustom={}
      aplicarProgramaActivo()
      boylePending={};boyleSyncError=false;boyleDraft=null
      Warmup.connect('test')
      window.writes=[]
      fbDb={collection:()=>({doc:()=>({set:async (data,options)=>writes.push({data,options})})})}
      window.originalRecovery=boyleRecovery;window.mockWarm=(pain,level='good',night=false)=>{
        boyleRecovery=()=>({...originalRecovery(),level,night,confidence:'Alta',lumbar:pain==null?'unknown':pain>=3?'limited':pain?'caution':'clear',d:{...originalRecovery().d,check:{stiffness:pain,pain10:0},turn:'Libre'},label:'Prueba'})
        renderWarmupBody()
      }
      document.querySelectorAll('.screen').forEach(e=>e.classList.remove('active'))
      document.getElementById('s-entreno').classList.add('active')
      document.getElementById('warmup-body').style.display='block'
      mockWarm(null,'unknown')
    }""")
    wu=page.locator('#warmup-body')
    results=page.evaluate("""()=>{
      const rows=[]
      for(const week of [1,4,7,10])for(const day of ['D1','D2','D3']){
       const phase=getFaseActual(week)
       const names=EJS_FASES[phase][day].map(n=>getVarianteActual(n))
       const p={lumbar:'clear',level:'good',confidence:'Alta',d:{turn:'Libre'}}
       const ids=(state,enabled={})=>Warmup.plan(day,names,state,{before:0,enabled}).blocks.flatMap(b=>b[1])
       const main=ids(p,{clean:true})
       if(ids(p).includes('clean')||ids({...p,night:true},{clean:true}).includes('clean'))throw Error('consentimiento')
       if(!main.includes('suboccipital')||main.some(id=>['hip1','low_back','lateral_squat','lateral_squat_mob','sldl','high_knee_skip'].includes(id)))throw Error('seguridad')
       if(new Set(main).size!==main.length||ids({...p,night:true}).includes('clean')||ids({...p,lumbar:'caution'}).includes('clean'))throw Error('control')
       rows.push([phase,day,main])
      }
      return rows
    }""")
    for phase,day,ids in results:
        print(phase,day,' '.join(ids))
        assert 'clean' in ids
        assert set({'D1':['kickstand','split','push'],'D2':['wallslide','hinge','reach'],'D3':['squat','row','push']}[day])<=set(ids)
        if day=='D2':
            assert ('split' if phase=='F1' else 'squat') in ids
    assert wu.locator('select, article').count()==0
    assert 'Valorar en Hoy' in wu.inner_text()
    def book():
        wu.locator('[data-mode=book]').click(timeout=2500)
        assert not wu.locator('select,[data-score],[data-done],[data-choice],[data-time],[data-pain]').count()
    def adapted():
        wu.locator('.wu-modes [data-mode=adapted]').click(timeout=2500)
    book()
    assert 'Lineal → Lateral → Lineal' in wu.inner_text()
    assert wu.locator('[data-block=linear]').count()==14
    assert wu.locator('#ref-hip1,#ref-low_back,#ref-lateral_squat_mob').count()==3
    assert wu.locator('details[data-block]').count()==36
    wu.locator('.wu-weeks summary').click()
    assert wu.locator('.wu-weeks td').all_inner_texts()==['Lineal','Lateral']*18
    wu.locator('[data-jump=dynamic]').click()
    assert 'lineal' in wu.locator('#wu-block-dynamic').inner_text()
    wu.locator('#ref-reverse_lunge summary').click()
    assert '3 repeticiones por lado' in wu.inner_text() and '20 yardas' not in wu.inner_text()
    assert '5.5' in wu.locator('#ref-reverse_lunge').inner_text()
    wu.locator('#ref-reverse_lunge .wu-pose').first.click()
    page.locator('dialog.wu-view').get_by_text('Cerrar').click()
    wu.locator('[data-preview=A]').click()
    assert wu.locator('[data-block=lateral]').count()==7 and not wu.locator('[data-block=linear]').count()
    assert wu.locator('#ref-lateral_squat,#ref-cross_under,#ref-crawl').count()==3
    assert '5.18' in wu.locator('#ref-shuffle').text_content()
    for width in [1280,360]:
        page.set_viewport_size(dict(width=width,height=800))
        assert wu.evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
    page.evaluate("Warmup.connect('test',{},{count:1})")
    adapted()
    book()
    assert 'Lateral → Lineal → Lateral' in wu.inner_text()
    assert wu.locator('[data-block=lateral]').count()==7
    assert page.evaluate("writes.length")==0
    adapted()
    assert 'Valorar en Hoy' in wu.inner_text()
    page.evaluate("Warmup.connect('test',{})")
    page.evaluate("mockWarm(0)")
    def score(when,n):
        wu.locator("[data-lumbar]").select_option("0",timeout=1800)
        wu.locator(f'[data-score="{when}"][data-value="{n}"]').click(timeout=1800)
    score('before',0)
    assert page.evaluate("""async()=>{
      const rows=(await (await fetch('./warmup_catalog.json')).json()).exercises
      const enabled=Object.fromEntries(rows.map(x=>[x.id,true]))
      const ids=new Set()
      for(const direction of ['L','A']){
        const plan=Warmup.plan('D1',['Remo'],{level:'good',lumbar:'clear',d:{}},{before:0,direction,enabled})
        const actual=plan.blocks.flatMap(b=>b[1])
        for(const block of ['foam','stretch','mobility','linear','lateral']){
          const group=rows.filter(x=>x.block===block&&actual.includes(x.id)).map(x=>x.id)
          if(group.join()!==actual.filter(id=>group.includes(id)).join())return false
        }
        for(const id of actual)ids.add(id)
      }
      ids.add('ham_wall')
      const included=rows.filter(x=>ids.has(x.id))
      if(included.length!==30||included.some(x=>!['active','conditional'].includes(x.status)))return false
      return (await Promise.all(included.flatMap(x=>[x.images.start,x.images.end].map(async name=>{
        const img=new Image()
        img.src='./warmup-img/'+name
        await img.decode()
        return img.naturalWidth===512&&img.naturalHeight===512
      })))).every(Boolean)
    }""")
    page.evaluate("ST.variantes={'Hang Clean':'Remo sentado'};mockWarm(0)")
    assert not wu.locator('[data-option=clean]').count()
    page.evaluate("ST.variantes={};mockWarm(0)")
    assert not wu.locator('#wu-clean').count()
    assert wu.locator('article').first.get_attribute('id')=='wu-suboccipital'
    wu.locator('[data-option=ham_wall]').click(timeout=2000)
    assert wu.locator('#wu-ham_wall').count() and not wu.locator('#wu-ham_box').count()
    wu.locator('[data-option=A]').click(timeout=2000)
    assert not wu.locator('#wu-high_knee_walk,#wu-shuffle').count()
    wu.locator('.wu-options summary').click()
    wu.locator('[data-option=shuffle]').click(timeout=2000)
    assert wu.locator('#wu-shuffle').count()
    wu.locator('[data-option=L]').click(timeout=2000)
    wu.locator('[data-option=clean]').click(timeout=2000)
    assert not wu.locator('#wu-shuffle').count()
    pair=wu.locator('#wu-suboccipital')
    assert pair.locator('img').count()==2
    pair.locator('button').first.click(timeout=3000)
    viewer=page.locator('dialog.wu-view')
    assert 'Inicio' in viewer.inner_text()
    viewer.get_by_text('Ver final').click()
    assert 'Final' in viewer.inner_text()
    viewer.get_by_text('Cerrar').click()
    viewer.wait_for(state='detached',timeout=2000)
    assert page.evaluate("""async()=>{
      const keys=Array.from(new Set(['ankle', 'back', 'band', 'bird', 'breath', 'bridge', 'heel', 'hinge', 'hip', 'push', 'reach', 'rock', 'roll', 'side', 'slide', 'squat', 'thorax', 'walk','clean','row','wallslide','flexor','split','kickstand']))
      return keys.length===24 && (await Promise.all(keys.flatMap(id=>[0,1].map(async i=>{
        const img=new Image()
        img.src='./warmup-img/'+id+'-'+i+'.webp'
        await img.decode()
        return img.naturalWidth===512
      })))).every(Boolean)
    }""")
    assert wu.locator('#wu-clean,#wu-kickstand,#wu-split,#wu-push').count()==4
    assert wu.locator('[data-time=suboccipital]').count()==1
    wu.locator('[data-time=suboccipital]').click(timeout=2000)
    assert 'Parar' in wu.inner_text()
    wu.locator('[data-done=suboccipital]').click(timeout=2000)
    assert 'Hecho' in wu.inner_text()
    page.evaluate("window.originalClock=Date.now;Date.now=()=>originalClock()+61000")
    page.wait_for_function("()=>document.querySelector('[data-time=suboccipital]').textContent==='Tiempo cumplido'",timeout=2000)
    page.evaluate("Date.now=originalClock")
    wu.locator('[data-time=upper_back]').click(timeout=2000)
    assert 'Parar' in wu.locator('[data-time=upper_back]').inner_text()
    wu.locator('[data-time=upper_back]').click(timeout=2000)
    assert 'Cronómetro' in wu.locator('[data-time=upper_back]').inner_text()
    for width in [360,1280]:
        page.set_viewport_size(dict(width=width,height=820))
        assert wu.evaluate('(el)=>el.scrollWidth<=el.clientWidth+1')
    page.set_viewport_size(dict(width=360,height=800))
    score('after',0)
    wu.locator('input').fill('50',timeout=2000)
    assert '5 × 20 kg' in wu.inner_text()
    assert page.evaluate('writes.every(x=>x.options.merge && Object.keys(x.data).join()==="warmupV3")')
    page.evaluate("ST.planDia[hoyLocal()]='Descanso';mockWarm(0)")
    score('before',0)
    assert 'Daily Mobility' in wu.inner_text() and not wu.locator('#wu-high_knee_walk,#wu-clean').count()
    wu.locator('[data-done=suboccipital]').click(timeout=2000)
    score('after',0)
    assert page.evaluate('writes.at(-1).data.warmupV3[hoyLocal()+"_daily"].after===0')
    page.evaluate("ST.planDia[hoyLocal()]='D2';mockWarm(1)")
    score('before',1)
    assert 'Con apoyo' in wu.inner_text() and not wu.locator('[data-time=hinge]').count()
    score('after',2)
    assert 'Pausa' in wu.inner_text() and not wu.locator('article').count()
    page.evaluate("ST.planDia[hoyLocal()]='D3';mockWarm(0)")
    assert not wu.locator('article').count()
    book()
    assert wu.locator('#ref-high_knee_run').count()==1
    adapted()
    assert 'Pausa' in wu.inner_text() and not wu.locator('article').count()
    assert page.evaluate('originalRecovery().level')=='low'
    page.evaluate("Warmup.connect('test',{});mockWarm(2,'mid')")
    score('before',2)
    assert 'Motivo' in wu.inner_text()
    score('after',0)
    assert 'Ha desaparecido' in wu.inner_text()
    assert page.evaluate('Warmup.response(hoyLocal()).resolved')
    assert not wu.locator('#wu-clean').count()
    page.evaluate("Warmup.connect('test',{});mockWarm(0)")
    score('before',0)
    wu.locator('[data-lumbar]').select_option('1',timeout=1700)
    wu.locator('[data-score=after][data-value="0"]').click(timeout=1700)
    assert 'Ha empeorado' in wu.inner_text() and not wu.locator('article').count()
    page.evaluate("Warmup.connect('test',{});mockWarm(3)")
    assert not wu.locator('article').count()
    page.evaluate("mockWarm(0,'good',true)")
    score('before',0)
    assert 'Suave' in wu.inner_text()
    wu.locator('[data-pain=walk]').click(timeout=2000)
    assert 'Molestia registrada' in wu.inner_text() and not wu.locator('article').count()
    assert page.evaluate('document.querySelector("#warmup-body").scrollWidth <= document.querySelector("#warmup-body").clientWidth + 1')
    page.evaluate("""()=>{boyleRecovery=originalRecovery;boyleMoveDate(0);boyleConnectRecovery(null)}""")
    assert page.locator('#boyle-rec-details').inner_text()==''
    print('Integración',errors[:3])
    assert not errors
    browser.close()
