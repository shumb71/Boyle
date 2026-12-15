import json
import os
import time
from zoneinfo import ZoneInfo
from datetime import date, datetime, timedelta, timezone

EMAIL    = os.environ.get("GARMIN_EMAIL", "")
PASSWORD = os.environ.get("GARMIN_PASSWORD", "")


DIAS_ATRAS     = 30

def login():
    from garminconnect import Garmin
    client = Garmin(email=EMAIL, password=PASSWORD)
    print("🔑 Haciendo login en Garmin...")
    client.login()
    print("✅ Login OK")
    return client

def cargar_historial_existente(FICHERO_SALIDA):
    if os.path.exists(FICHERO_SALIDA):
        try:
            with open(FICHERO_SALIDA, "r", encoding="utf-8") as f:
                data = json.load(f)
                dias = data.get("dias", {})
                print(f"📂 Historial existente: {len(dias)} día(s)")
                return dias
        except Exception:
            raise RuntimeError("Historial ilegible, no se sobrescribe")
    return {}

def fetch_dia(client, fecha_str, reintentos=2):
    d = {"fecha": fecha_str}

    for intento in range(reintentos + 1):
        try:
            stats = client.get_stats(fecha_str)
            d["pasos"]            = stats.get("totalSteps")
            d["calorias_dia"]     = stats.get("totalKilocalories")
            d["calorias_activas"] = stats.get("activeKilocalories")
            d["distancia_km"]     = round(stats["totalDistanceMeters"] / 1000, 2) if stats.get("totalDistanceMeters") is not None else None
            d["minutos_activos"]  = stats.get("moderateIntensityMinutes")
            d["fc_reposo"]        = stats.get("restingHeartRate")
            d["estres_medio"]     = stats.get("averageStressLevel")
            print(f"  Pasos: {d['pasos']}")
            break
        except Exception as e:
            print(f"  ⚠️ Stats intento {intento+1}: fallo de consulta")
            if intento < reintentos:
                time.sleep(3)

    try:
        sueno = client.get_sleep_data(fecha_str)
        sd = sueno.get("dailySleepDTO", {})
        d["sueno_total_min"]    = sd["sleepTimeSeconds"] // 60 if sd.get("sleepTimeSeconds") is not None else None
        d["sueno_profundo_min"] = sd["deepSleepSeconds"] // 60 if sd.get("deepSleepSeconds") is not None else None
        d["sueno_ligero_min"]   = sd["lightSleepSeconds"] // 60 if sd.get("lightSleepSeconds") is not None else None
        d["sueno_rem_min"]      = sd["remSleepSeconds"] // 60 if sd.get("remSleepSeconds") is not None else None
        d["sueno_puntuacion"]   = sd.get("sleepScores", {}).get("overall", {}).get("value")
        print(f"  Sueño: {d['sueno_total_min']} min")
    except Exception as e:
        print(f"  ⚠️ Sueño: fallo de consulta")

    try:
        bb = client.get_body_battery(fecha_str)
        if bb:
            vals = [x.get("value") for x in bb if x.get("value") is not None]
            if vals:
                d["body_battery_max"] = max(vals)
                d["body_battery_min"] = min(vals)
        print(f"  Body Battery OK")
    except Exception as e:
        print(f"  ⚠️ Body Battery: fallo de consulta")

    try:
        acts = client.get_activities_by_date(fecha_str, fecha_str)
        if isinstance(acts, list):
            d["actividades"] = []
            for a in acts:
                act = {
                    "id": str(a["activityId"]) if a.get("activityId") is not None else None,
                    "distancia_km": a["distance"] / 1000 if isinstance(a.get("distance"), (int, float)) else None,
                    "nombre":       a.get("activityName", ""),
                    "tipo":         a.get("activityType", {}).get("typeKey", ""),
                    "duracion_min": round(a["duration"] / 60) if a.get("duration") is not None else None,
                    "calorias":     a.get("calories"),
                    "fc_media":     a.get("averageHR"),
                    "fc_max":       a.get("maxHR"),
                }
                if a.get("startTimeGMT"):
                    try:
                        start = datetime.fromisoformat(a["startTimeGMT"].replace("Z", "+00:00"))
                        start = start.astimezone(timezone.utc) if start.tzinfo else start.replace(tzinfo=timezone.utc)
                        act["inicio"] = start.isoformat()
                        elapsed = a.get("elapsedDuration") or a.get("duration")
                        if isinstance(elapsed, (int, float)) and 0 < elapsed <= 86400:
                            act["fin"] = (start + timedelta(seconds=elapsed)).isoformat()
                    except (TypeError, ValueError, AttributeError):
                        pass
                d["actividades"].append(act)
                tipo = act["tipo"].lower()
                if "strength" in tipo or "fuerza" in tipo or "weight" in tipo:
                    d["fuerza"] = act
            print(f"  Actividades: {len(acts)}")
    except Exception as e:
        print(f"  ⚠️ Actividades: fallo de consulta")

    return d

def main(FICHERO_SALIDA):
    attempt = datetime.now(timezone.utc).isoformat()
    if not EMAIL or not PASSWORD:
        print("❌ Faltan GARMIN_EMAIL o GARMIN_PASSWORD")
        exit(1)

    dias_existentes = cargar_historial_existente(FICHERO_SALIDA)
    hoy = datetime.now(ZoneInfo("Europe/Madrid")).date()
    fechas_a_descargar = []

    for i in range(0, DIAS_ATRAS + 1):
        fecha = (hoy - timedelta(days=i)).isoformat()
        if i <= 3:
            # Últimos 3 días siempre se re-descargan (datos pueden llegar tarde)
            fechas_a_descargar.append(fecha)
            print(f"🔄 {fecha} — últimos 3 días, siempre se actualiza")
        elif fecha not in dias_existentes:
            fechas_a_descargar.append(fecha)
            print(f"📥 {fecha} — falta, se descarga")
        else:
            print(f"⏭️  {fecha} — ya existe, saltando")

    print(f"\n📥 Descargando {len(fechas_a_descargar)} día(s)...\n")

    # Login con reintentos
    client = None
    for intento in range(3):
        try:
            client = login()
            break
        except Exception as e:
            print(f"⚠️ Login intento {intento+1} fallido: fallo de consulta")
            if intento < 2:
                time.sleep(5)

    if not client:
        print("❌ No se pudo hacer login después de 3 intentos")
        exit(1)

    for fecha in sorted(fechas_a_descargar):
        print(f"\n📅 {fecha}")
        try:
            datos = fetch_dia(client, fecha)
            previous = dias_existentes.get(fecha, {})
            if "actividades" in datos:
                previous.pop("fuerza", None)
            previous.update({k:v for k,v in datos.items() if v is not None})
            previous["_sync"] = {k: datetime.now(timezone.utc).isoformat() for k,v in datos.items() if v is not None}
            dias_existentes[fecha] = previous
        except Exception as e:
            print(f"  ❌ Error: fallo de consulta")
        time.sleep(1)  # Pausa entre peticiones para no saturar la API

    with open(FICHERO_SALIDA, "w", encoding="utf-8") as f:
        json.dump({
            "schema": 2,
            "attempt": attempt,
            "dias": dias_existentes,
            "actualizado": datetime.now(timezone.utc).isoformat()
        }, f, ensure_ascii=False, indent=2)

    print(f"\n✅ Historial guardado: {len(dias_existentes)} días totales")
