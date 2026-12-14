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
with TemporaryDirectory() as tmp:
    path=Path(tmp)/"seed.json"
    for source in ["fitbit","garmin"]:
        rows={(today-timedelta(days=i)).isoformat():{"hrv":42,"fc_reposo":54,"sueno_total_min":460} if source=="fitbit" else {"actividades":[]} for i in range(32)}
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
    elif u.hostname=="127.0.0.1" and u.path in ["/index.html","/recovery2.js","/recovery-ui.js","/body-composition.js","/warmup.js"]:
        r.fulfill(path=Path(u.path[1:]))
    else:
        r.abort()

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"),args=["--no-sandbox"])
    def device(identity):
        p=browser.new_page(service_workers="block",timezone_id="Europe/Madrid")
        p.set_default_timeout(6000)
        p.route("**/*",route)
        p.goto("http://127.0.0.1:8787/index.html")
        for sdk in ["app","firestore"]:
            p.add_script_tag(path=Path(os.environ["SDK_DIR"])/(sdk+".js"))
        p.evaluate("""uid=>{
         firebase.initializeApp({projectId:'demo-recovery',apiKey:'demo',appId:'demo'})
         fbDb=firebase.firestore()
         fbDb.useEmulator('127.0.0.1',8787,{mockUserToken:{sub:uid}})
         fbUser={uid};boyleConnectRecovery(fbUser)
        }""",identity)
        return p
    a,b=device(uid),device(uid)
    a.evaluate("async()=>{await fetchGarminAuto(false);await fetchFitbitAuto(false)}")
    assert a.evaluate("boyleRecovery().score!==null && !Object.keys(r2Errors).length")
    a.evaluate("""()=>{document.querySelectorAll('#br-checkin [role=group]').forEach((row,i)=>row.querySelectorAll('button')[i===0?3:0].click());boyleSaveCheckin()}""")
    b.wait_for_function("()=>boyleReadCheckin(hoyLocal())?.pain===3")
    a.wait_for_function("()=>Object.keys(boylePending).length===0")
    assert b.evaluate("boyleRecovery().lumbar==='limited'")
    print("Valoración recibida en el segundo navegador",flush=True)
    other=device(uid+"-otro")
    for p,operation in [(other,"get()"),(a,"set({payload:'test'})")]:
        result=p.evaluate("""async uid=>{try{await fbDb.doc('usuarios_v2/'+uid+'/sensores/fitbit')."""+operation+""";return 'ok'}catch(e){return e.code}}""",uid)
        assert result=="permission-denied",result
    print("Acceso cruzado y escritura del cliente denegados")
    browser.close()
