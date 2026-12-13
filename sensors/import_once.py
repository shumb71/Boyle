"""One-time copy in Cloud Shell. No private key, no local data files."""
import json
import re
import subprocess
import sys
from datetime import date
from urllib.request import Request, urlopen
from urllib.error import HTTPError

BASE = "https://raw.githubusercontent.com/shumb71/Boyle/adb0416c255e2114512e50a5914c1395f24ded83/"
DB = "projects/entreno-pro/databases/(default)/documents"
API = "https://firestore.googleapis.com/v1/"


def source(name):
    with urlopen(BASE + name, timeout=40) as r:
        return r.read().decode("utf-8")


def load():
    html = source("index.html")
    ids = re.findall(r"user\.uid !== '([A-Za-z0-9]{20,64})'", html)
    if len(ids) != 1 or 'projectId: "entreno-pro"' not in html:
        raise ValueError("Proyecto o usuario sin verificar")
    docs = {}
    for provider in ("fitbit","garmin"):
        data = json.loads(source(provider + "_historial.json"))
        if not data["dias"] or not data["actualizado"]:
            raise ValueError("Falta el historial")
        for day,row in data["dias"].items():
            if date.fromisoformat(day).isoformat()!=day or not isinstance(row,dict):
                raise ValueError("Fecha o fila no válida")
        payload = json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(",",":"))
        if len(payload.encode())>900000:
            raise ValueError("Documento demasiado grande")
        docs[DB+"/usuarios_v2/"+ids[0]+"/sensores/"+provider]=payload
        print(provider,len(data["dias"]),"fechas",data["actualizado"])
    return docs


def copy(docs,token):
    def call(path,body=None):
        req=Request(API+path, data=None if body is None else json.dumps(body).encode(),
                    headers={"Authorization":"Bearer "+token,"Content-Type":"application/json"})
        with urlopen(req, timeout=45) as r:
            return json.load(r)
    def read(name):
        try:
            return call(name)["fields"]["payload"]["stringValue"]
        except HTTPError as e:
            if e.code!=404:
                raise
            return None
    writes=[]
    for name,payload in docs.items():
        current=read(name)
        if current is None:
            writes.append({"update":{"name":name,"fields":{"payload":{"stringValue":payload}}},
                           "currentDocument":{"exists":False}})
        elif json.loads(current)!=json.loads(payload):
            raise ValueError("Ya existe un historial diferente. No se sobrescribe.")
    if writes:
        call(DB+":commit",{"writes":writes})
    for name,payload in docs.items():
        if json.loads(read(name))!=json.loads(payload):
            raise ValueError("No se pudo verificar el contenido")
    print("COPIA VERIFICADA · Fitbit y Garmin")


if __name__=="__main__":
    try:
        docs=load()
        if sys.argv[1:]==["--copy"]:
            token=subprocess.check_output(["gcloud","auth","print-access-token"],text=True).strip()
            copy(docs,token)
        else:
            print("Solo comprobación. Para copiar ejecuta con --copy.")
    except HTTPError as e:
        sys.exit("Error HTTP "+str(e.code)+" en "+e.headers.get("Server","servicio remoto")+". Copia sin confirmar.")
    except ValueError as e:
        sys.exit(str(e))
    except Exception as e:
        sys.exit("Copia sin confirmar: "+type(e).__name__)
