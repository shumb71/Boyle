"""Private, server-only bridge. Run as python -m sensors.ingest fitbit|garmin."""
import argparse
import contextlib
import io
import json
import os
import re
from datetime import datetime
from pathlib import Path
from tempfile import TemporaryDirectory


def encode(data, original):
    days = data["dias"]
    if not days or not set(original["dias"]).issubset(days):
        raise ValueError("Historial incompleto")
    for day, row in days.items():
        if datetime.strptime(day, "%Y-%m-%d").date().isoformat() != day or not isinstance(row, dict):
            raise ValueError("Fecha o fila incorrecta")
    raw = json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":"))
    if len(raw.encode()) > 900000:
        raise ValueError("Dividir por meses antes de continuar")
    return {"payload": raw}


def run(ref, source, seed=None):
    snapshot = ref.get()
    if seed:
        if snapshot.exists:
            raise ValueError("El destino ya existe")
        data = json.loads(Path(seed).read_text())
        ref.create(encode(data, {"dias": {}}))
        return
    if not snapshot.exists:
        raise ValueError("Importar primero el histórico")
    original = json.loads(snapshot.get("payload"))
    with TemporaryDirectory() as folder:
        path = Path(folder) / "sensor.json"
        path.write_text(snapshot.get("payload"))
        with contextlib.redirect_stdout(io.StringIO()):
            source.main(path)
        updated = json.loads(path.read_text())
        if not any(row.get("_sync") != original["dias"].get(day, {}).get("_sync") and row.get("_sync")
                   for day, row in updated["dias"].items()):
            raise ValueError("No hay lecturas nuevas verificadas")
        payload = encode(updated, original)
        ref.update(payload, option=ref._client.write_option(last_update_time=snapshot.update_time))
        if ref.get().get("payload") != payload["payload"]:
            raise ValueError("Verificación fallida")
        print("Actualización verificada")


if __name__ == "__main__":
    from google.cloud import firestore
    from . import fitbit_sync, garmin_sync_v8
    parser = argparse.ArgumentParser()
    parser.add_argument("provider", choices=["fitbit","garmin"])
    parser.add_argument("--seed")
    args = parser.parse_args()
    if os.getenv("GITHUB_ACTIONS") == "true":
        if args.seed:
            parser.error("Importación deshabilitada")
        uid, = re.findall(r"user\.uid !== '([A-Za-z0-9]{20,64})'", Path("index.html").read_text())
    else:
        uid = os.environ["BOYLE_OWNER_UID"]
    if not uid or "/" in uid:
        raise ValueError("Usuario incorrecto")
    client = firestore.Client(project=os.environ["BOYLE_PROJECT_ID"])
    ref = client.collection("usuarios_v2").document(uid).collection("sensores").document(args.provider)
    try:
        run(ref, fitbit_sync if args.provider == "fitbit" else garmin_sync_v8, args.seed)
    except Exception:
        raise SystemExit("Sincronización privada interrumpida. Revisar acceso, tamaño y concurrencia.") from None
