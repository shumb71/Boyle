"""Entorno local aislado. Ejecutar python -m tests.emulator con el emulador activo."""
import os
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from datetime import datetime, timezone, timedelta
from zoneinfo import ZoneInfo
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from google.cloud import firestore
from sensors.ingest import run

os.environ["FIRESTORE_EMULATOR_HOST"]="127.0.0.1:8787"
db=firestore.Client(project="demo-recovery")
now=datetime.now(timezone.utc)
today=now.astimezone(ZoneInfo("Europe/Madrid")).date()
from uuid import uuid4
uid=uuid4().hex
base=db.collection("usuarios_v2").document(uid)
base.set({"bodyCompositionV1":{"profile":dict(age=40,height=170,startKg=80,goalKg=70,kcal=2100,p=120,fat=70,carbs=200,steps=8000,strength=3),
    "days":{(today-timedelta(days=i)).isoformat():dict(kcal=1900 if i==0 else 2100,kg=80,complete=True) for i in range(52)}}})
with TemporaryDirectory() as tmp:
    path=Path(tmp)/"seed.json"
    for source in ["fitbit","garmin"]:
        rows={(today-timedelta(days=i)).isoformat():{"hrv":42,"fc_reposo":54,"sueno_total_min":460} if source=="fitbit" else {"actividades":[]} for i in range(32)}
        activity=dict(id="demo",inicio=now.isoformat(),tipo="strength_training",duracion_min=45,calorias=320)
        if source=="fitbit":
            rows[today.isoformat()].update(actividadesFitbit=[dict(activity,calorias=300)],calorias_dia=2345)
        else:
            rows[today.isoformat()].update(actividades=[activity],calorias_dia=2450,calorias_activas=650)
        path.write_text(json.dumps({"dias":rows,"actualizado":now.isoformat()}))
        ref=base.collection("sensores").document(source)
        run(ref,None,path)
        class Update:
            def main(file):
                d=json.loads(file.read_text())
                d["dias"][today.isoformat()]["_sync"]={k:now.isoformat() for k in rows[today.isoformat()]}
                d.update(schema=2,attempt=now.isoformat())
                file.write_text(json.dumps(d))
        run(ref,Update)
print("Importación privada y actualización verificadas",flush=True)
def route(r):
    u=urlparse(r.request.url)
    if u.hostname=="127.0.0.1" and u.port==8787 and u.path.startswith(("/google.firestore","/v1/")):
        r.continue_()
    elif u.hostname=="127.0.0.1" and u.path in ["/index.html","/activity-manager.js","/activity-manager-ui.js","/recovery2.js","/recovery-ui.js","/body-composition.js","/energy-balance.js","/warmup.js"]:
        r.fulfill(path=Path(u.path[1:]))
    else:
        r.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--no-sandbox"])
    def device(identity):
        p=browser.new_page(viewport={"width":360,"height":800},service_workers="block",timezone_id="Europe/Madrid")
        p.set_default_timeout(6000)
        p.route("**/*",route)
        p.goto("http://127.0.0.1:8787/index.html")
        for sdk in ["app","firestore"]:
            p.add_script_tag(path=Path(os.environ["SDK_DIR"])/(sdk+".js"))
        p.evaluate("""uid=>{
         firebase.initializeApp({projectId:'demo-recovery',apiKey:'demo',appId:'demo'})
         fbDb=firebase.firestore()
         fbDb.useEmulator('127.0.0.1',8787,{mockUserToken:{sub:uid}})
         fbUser={uid};boyleConnectRecovery(fbUser);BoyleBody.connect(fbUser)
         document.documentElement.classList.remove('boyle-locked')
         document.getElementById('boyle-auth-gate').hidden=true
        }""",identity)
        return p
    a,b=device(uid),device(uid)
    a.evaluate("goTo('cal')")
    assert a.evaluate("calDiaSeleccionado===hoyLocal()")
    a.evaluate("async()=>{await fetchGarminAuto(false);await fetchFitbitAuto(false)}")
    assert a.locator('#cal-detalle .am-remove').count()==2
    a.evaluate("goTo('hoy')")
    assert a.evaluate("boyleRecovery().score!==null && !Object.keys(r2Errors).length")
    a.evaluate("""()=>{document.querySelectorAll('#br-checkin [role=group]').forEach((row,i)=>row.querySelectorAll('button')[i===1?6:0].click());boyleSaveCheckin()}""")
    b.wait_for_function("()=>boyleReadCheckin(hoyLocal())?.pain===3")
    a.wait_for_function("()=>Object.keys(boylePending).length===0")
    assert b.evaluate("boyleRecovery().lumbar==='limited'")
    print("Valoración recibida en el segundo navegador",flush=True)
    b.evaluate("async()=>{await fetchFitbitAuto(false);await fetchGarminAuto(false)}")
    a.wait_for_function("()=>boyleRecovery().d.load.activity===45 && boyleRecovery().d.load.uncertain")
    a.on('dialog',lambda dialog:dialog.accept())
    a.locator('#am-today button').click()
    assert a.locator('#am-dialog article').count()==2
    assert a.evaluate("()=>{const d=document.querySelector('#am-dialog');return d.scrollWidth<=d.clientWidth}")
    a.get_by_role('button',name='Conservar Fitbit').click()
    b.wait_for_function("()=>boyleRecovery().d.acts[0]?.src==='F' && !boyleRecovery().d.load.uncertain")
    b.evaluate("async()=>{await fetchGarminAuto(false);document.getElementById('s-nut').classList.add('active');BoyleBody.refresh()}")
    balance=b.locator('#bc-balance').text_content()
    assert '2345 kcal' in balance and '300 kcal' in balance and '320 kcal' not in balance and '1900 kcal' in balance,balance
    assert '2450 kcal' in balance and '650 kcal' in balance and '1800 kcal' in balance,balance
    assert 'Déficit estimado · 200 kcal · provisional' in balance,balance
    assert '7 de 7' in b.locator('#bc-trend').text_content()
    b.locator('#bc-span').select_option('30')
    assert b.locator('#bc-trend tbody tr').count()==30
    assert '30 de 30' in b.locator('#bc-trend').text_content()
    assert b.locator('#bc-balance').evaluate('el=>el.scrollWidth<=el.clientWidth')
    assert b.evaluate("BoyleBody.target(hoyLocal()).kcal===2100")
    a.locator('[data-filter=status]').select_option('resolved')
    a.get_by_role('button',name='Excluir ambas').click()
    b.wait_for_function("()=>boyleRecovery().d.acts.length===0")
    a.get_by_role('button',name='Contar ambas').click()
    b.wait_for_function("()=>boyleRecovery().d.load.activity===90")
    print("Revisión móvil, persistencia, recuperación y balance verificados")
    a.locator('[data-filter=status]').select_option('log')
    assert a.locator('#am-dialog section').count()==3
    a.locator('#am-dialog summary').click()
    a.locator('#am-mode').select_option('auto')
    a.locator('#am-threshold').fill('65')
    a.locator('#am-save').click()
    b.wait_for_function("()=>ActivityUI.data().settings.threshold===65")
    assert b.evaluate("boyleRecovery().d.load.activity===90")
    a.locator('#am-dialog header button').click()
    a.evaluate("goTo('cal')")
    assert a.evaluate("calDiaSeleccionado===hoyLocal() && document.querySelector('.cal-sel').dataset.fecha===hoyLocal()")
    assert a.locator('#cal-detalle').is_visible()
    assert '1800 kcal' in a.locator('#cal-energy').text_content()
    assert a.locator('#cal-detalle .am-remove').count()==2
    a.locator('#cal-detalle [data-source=G] .am-remove').click()
    b.wait_for_function("()=>boyleRecovery().d.acts.length===1 && boyleRecovery().d.acts[0].src==='F'")
    a.evaluate("goTo('cal')")
    assert a.evaluate("calDiaSeleccionado===hoyLocal()")
    a.evaluate("async()=>{await fetchGarminAuto(false);await fetchFitbitAuto(false)}")
    assert a.locator('#cal-detalle .am-remove').count()==1
    a.evaluate("calSelDia(Recovery2.shift(hoyLocal(),-1));renders.cal()")
    assert a.evaluate("calDiaSeleccionado===Recovery2.shift(hoyLocal(),-1)")
    a.evaluate("goTo('hoy')")
    a.locator('#am-today button').click()
    a.locator('.am-removed summary').click()
    a.locator('[data-restore]').click()
    b.wait_for_function("()=>boyleRecovery().d.load.activity===90")
    a.locator('#am-dialog header button').click()
    a.locator('#f-garmin-data [data-source=F] .am-remove').click()
    b.wait_for_function("()=>boyleRecovery().d.acts.length===1 && boyleRecovery().d.acts[0].src==='G'")
    a.evaluate("goTo('cal')")
    assert a.evaluate("calDiaSeleccionado===hoyLocal()")
    assert a.locator('#cal-detalle .am-remove').count()==1
    print("Calendario, exclusión individual y restauración en dos dispositivos verificadas")
    other=device(uid+"-otro")
    for p,operation in [(other,"get()"),(a,"set({payload:'test'})")]:
        result=p.evaluate("""async uid=>{try{await fbDb.doc('usuarios_v2/'+uid+'/sensores/fitbit')."""+operation+""";return 'ok'}catch(e){return e.code}}""",uid)
        assert result=="permission-denied",result
    print("Acceso cruzado y escritura del cliente denegados")
    browser.close()
