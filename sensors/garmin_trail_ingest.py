"""Optional private Trail FIT importer. Never writes the original FIT or full route."""
import contextlib
import io
import json
import logging
import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
from .garmin_trail_fit import compare_activity, decode_zip, lap_details, SCHEMA

MAX_PAYLOAD = 850000
MAX_PER_RUN = 8


def dumps(doc):
    payload = json.dumps(doc, allow_nan=False, ensure_ascii=False, separators=(",",":"))
    if len(payload.encode("utf-8")) > MAX_PAYLOAD:
        raise ValueError("private storage capacity")
    return {"payload":payload}


def load(snapshot, default):
    if not snapshot.exists:
        raise ValueError("private document not seeded by owner")
    value=json.loads(snapshot.get("payload"))
    if value.get("schema")!=SCHEMA:
        raise ValueError("unsupported schema")
    return value


def choose(client, existing, today):
    """Recent running/walking only; no automatic historic backfill."""
    selected={}
    for ago in range(4):
        day=(today-timedelta(days=ago)).isoformat()
        for a in client.get_activities_by_date(day,day):
            ident=str(a.get("activityId",""))
            kind=a.get("activityType",{}).get("typeKey","").lower()
            if re.fullmatch(r"[0-9]+",ident) and existing.get(ident,{}).get('details_version',0)<2 and (
                "running" in kind or kind in ("walking","hiking")
            ):
                selected[ident]=(day,kind)
    return list(selected.items())[:MAX_PER_RUN]


def process(client, refs, reports, selected, performance_cache=None):
    """Per activity atomic in-memory update. Failed downloads remain eligible for retry."""
    ok=failed=0
    for ident,(day,kind) in selected:
        try:
            raw=client.download_activity(ident,client.ActivityDownloadFormat.ORIGINAL)
            messages=decode_zip(raw)
            if performance_cache is not None:
                try:
                    from .trail_performance import analyse
                    performance_cache[ident]=analyse(messages,ident,day,kind)
                except Exception:
                    pass  # The existing hill importer must remain independent.
            details=lap_details(messages)
            if ident in reports:
                # Enrich only the existing record. Keep its references and segment times unchanged.
                next_refs=refs
                new={**reports[ident],**details}
            else:
                next_refs,report=compare_activity(messages,refs)
                new={"activity_id":ident,"date":day,"type":kind,**report,**details}
            next_reports={**reports,ident:new}
            # Never replace previous reports with a partial payload.
            dumps({"schema":SCHEMA,"segments":next_refs})
            dumps({"schema":SCHEMA,"activities":next_reports})
            refs,reports=next_refs,next_reports
            ok+=1
        except Exception:
            failed+=1
    return refs,reports,ok,failed


def write_both(client, refs_doc, reports_doc, refs_snap, reports_snap, refs, reports):
    batch=client.batch()
    expected=[]
    now=datetime.now(timezone.utc).isoformat()
    for doc,snap,data in (
        (refs_doc,refs_snap,{"schema":SCHEMA,"segments":refs}),
        (reports_doc,reports_snap,{"schema":SCHEMA,"updated_at":now,"activities":reports}),
    ):
        payload=dumps(data)
        if not snap.exists:
            raise ValueError("private document not seeded by owner")
        batch.update(doc,payload,option=client.write_option(last_update_time=snap.update_time))
        expected.append((doc,payload['payload']))
    batch.commit()
    for doc,body in expected:
        if doc.get().get('payload')!=body:
            raise ValueError('private write verification failed')


def performance_permission_check(project):
    """Read-only diagnostic of this service account; never prints tokens or resource names."""
    try:
        import google.auth
        from google.auth.transport.requests import AuthorizedSession
        cred,_=google.auth.default(scopes=['https://www.googleapis.com/auth/cloud-platform'])
        names=['datastore.entities.get','datastore.entities.update','datastore.entities.create']
        with AuthorizedSession(cred) as session:
            response=session.post('https://cloudresourcemanager.googleapis.com/v1/projects/'+project+':testIamPermissions',json={'permissions':names},timeout=15)
            if response.status_code!=200:return None
            present=set(response.json().get('permissions',[]))
            return {x.split('.')[-1]:x in present for x in names}
    except Exception:return None

def run():
    # Separate gate: requires explicit release and verification of deployed rules.
    if os.getenv("BOYLE_TRAIL_FIT_ENABLED")!="true" or os.getenv("BOYLE_TRAIL_FIT_RULES_VERIFIED")!="true":
        print("TRAIL_FIT_DISABLED")
        return
    from google.cloud import firestore
    from garminconnect import Garmin
    if os.getenv("GITHUB_ACTIONS")=="true":
        uid,=re.findall(r"user\.uid !== '([A-Za-z0-9]{20,64})'",Path("index.html").read_text())
    else:
        uid=os.environ["BOYLE_OWNER_UID"]
    if not re.fullmatch(r"[A-Za-z0-9]{20,64}",uid):
        raise ValueError("invalid owner")
    db=firestore.Client(project=os.environ["BOYLE_PROJECT_ID"])
    # Private sensor documents: reference coordinates are never sent to the browser.
    base=db.collection("usuarios_v2").document(uid).collection("sensores")
    ref_doc=base.document("garmin_fit_ref")
    report_doc=base.document("garmin_fit_report")
    sr,sp=ref_doc.get(),report_doc.get()
    refs=load(sr,{"schema":SCHEMA,"segments":[]})["segments"]
    reports=load(sp,{"schema":SCHEMA,"activities":{}})["activities"]
    logging.disable(logging.CRITICAL)
    with contextlib.redirect_stdout(io.StringIO()),contextlib.redirect_stderr(io.StringIO()):
        g=Garmin(email=os.environ["GARMIN_EMAIL"],password=os.environ["GARMIN_PASSWORD"])
        g.login()
        today=datetime.now(ZoneInfo("Europe/Madrid")).date()
        selected=choose(g,reports,today)
        from .trail_performance_ingest import enabled, update, SeedRequired
        performance_cache={} if enabled(os.environ) else None
        refs,reports,ok,failed=process(g,refs,reports,selected,performance_cache)
        if ok:
            write_both(db,ref_doc,report_doc,sr,sp,refs,reports)
        perf_status=None
        if performance_cache is not None:
            try:
                perf_status=update(g,db,base,today,performance_cache)
            except SeedRequired:
                perf_status={'error':'seed_required'}
            except Exception as exc:
                perf_status={'error':'permission' if exc.__class__.__name__ in ('PermissionDenied','Forbidden','Unauthenticated') else 'quota' if exc.__class__.__name__=='ResourceExhausted' else 'precondition' if exc.__class__.__name__=='FailedPrecondition' else 'other'}
                if perf_status['error']=='permission':
                    perf_status['stage']=getattr(exc,'trail_stage','UNKNOWN')
                    perf_status['iam']=performance_permission_check(os.environ['BOYLE_PROJECT_ID'])
    # Logs contain status only (no activity identifiers or route data).
    print("TRAIL_FIT_WRITE_VERIFIED" if ok else "TRAIL_FIT_NO_NEW_DATA")
    if ok and any(r.get("segments") for r in reports.values()):
        print("TRAIL_FIT_MATCHED_SEGMENT_AVAILABLE")
    if perf_status and "error" in perf_status:
        print("TRAIL_PERFORMANCE_SYNC_FAILED_"+perf_status["error"].upper())
        if perf_status.get("stage") in ("INDEX_READ","SHARD_READ","BATCH_WRITE","VERIFY_READ","UNKNOWN"):
            print("TRAIL_PERFORMANCE_PERMISSION_STAGE_"+perf_status["stage"])
        if perf_status.get("iam") is not None:
            for k in ("get","update","create"):
                print("TRAIL_PERFORMANCE_IAM_"+k.upper()+"_"+("ALLOWED" if perf_status["iam"].get(k) else "NOT_GRANTED"))
    elif perf_status is not None:
        print("TRAIL_PERFORMANCE_SYNC_VERIFIED" if not perf_status["failed"] else "TRAIL_PERFORMANCE_SYNC_PARTIAL")
        if perf_status["processed"]:
            print("TRAIL_PERFORMANCE_REAL_FIT_SUMMARY_VERIFIED")
            if perf_status["power_available"]:print("TRAIL_PERFORMANCE_REAL_POWER_CURVE_AVAILABLE")
        if perf_status.get("physiology_state") in ("available","retained","unavailable","unverified","capacity"):
            print("TRAIL_PERFORMANCE_PHYSIOLOGY_"+perf_status["physiology_state"].upper())
        if perf_status.get("vo2_available"):print("TRAIL_PERFORMANCE_VO2_ESTIMATE_AVAILABLE")
        if perf_status.get("threshold_available"):print("TRAIL_PERFORMANCE_THRESHOLD_ESTIMATE_AVAILABLE")
        if perf_status["complete"]:print("TRAIL_PERFORMANCE_BACKFILL_COMPLETE")
    if failed:
        print("TRAIL_FIT_SYNC_PARTIAL")
        raise RuntimeError("some FIT downloads pending")


if __name__=="__main__":
    try:
        run()
    except Exception:
        raise SystemExit("TRAIL_FIT_SYNC_FAILED") from None
