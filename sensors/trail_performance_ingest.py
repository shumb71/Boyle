"""Opt-in fixed private performance pool, seeded once by the owner. No raw tracks, no secrets/log IDs."""
import json,re
from datetime import datetime,timedelta,timezone
from .garmin_trail_fit import decode_zip
from .trail_performance import analyse,VERSION,CURVE_REVISION
from .trail_physiology import collect

INDEX='garmin_perf_index';MAX_BYTES=850000;PAGE=50;OVERLAP=8;MAX_RUN=8;SHARDS=48;STORAGE='fixed_pool_48'

def enabled(env):return env.get('BOYLE_TRAIL_PERFORMANCE_ENABLED')=='true' and env.get('BOYLE_TRAIL_PERFORMANCE_RULES_VERIFIED')=='true'

def encode(d):
    p=json.dumps(d,allow_nan=False,ensure_ascii=False,separators=(',',':'))
    if len(p.encode('utf-8'))>MAX_BYTES:raise ValueError('performance shard capacity')
    return {'payload':p}

def checked(stage,fn):
    try:return fn()
    except Exception as exc:
        if exc.__class__.__name__ in ('PermissionDenied','Forbidden','Unauthenticated'):
            setattr(exc,'trail_stage',stage)
        raise

class SeedRequired(ValueError):
    pass

def empty_index():return {'schema':VERSION,'storage':STORAGE,'parts':[],'offset':0,'pending':[],'retry':[],'complete':False,'updated_at':None,'seen':{},'rescan_after':None,'skipped_metadata':0}

def read(snap,default):
    if not snap.exists:return default
    data=json.loads(snap.get('payload'))
    if not isinstance(data,dict) or data.get('schema')!=VERSION:raise ValueError('unsupported performance data')
    return data

def entry(a,fallback=None):
    ident=str(a.get('activityId',''));kind=str((a.get('activityType') or {}).get('typeKey','')).lower();day=str(a.get('startTimeLocal') or fallback or '')[:10]
    if not re.fullmatch(r'[0-9]{1,24}',ident) or not re.fullmatch(r'[a-z0-9_]{1,40}',kind) or not ('running' in kind or kind in ('walking','hiking')):return None
    try:day=datetime.fromisoformat(day).date().isoformat()
    except ValueError:return None
    return [ident,day,kind]

def pool_part(slot):return 'garmin_perf_0000_%02d_%d'%(slot//4+1,slot%4)

def part(e):return pool_part(int(e[0])%SHARDS)

def dedup(rows):
    d={}
    for r in rows:d.setdefault(r[0],r)
    return list(d.values())

def recent(client,today):
    result=[]
    for k in range(4):
        d=(today-timedelta(days=k)).isoformat()
        for a in client.get_activities_by_date(d,d):
            x=entry(a,d)
            if x:result.append(x)
    return dedup(result)

def pending_page(client,index):
    if index['complete']:return
    # Overlap protects ordinary insertions/deletions around a page boundary;
    # all entries are deduplicated against persisted shards before downloading.
    raw=client.get_activities(start=index['offset'],limit=PAGE)
    if not isinstance(raw,list):raise ValueError('invalid activity page')
    added=[]
    for a in raw:
        x=entry(a)
        if x:added.append(x)
        elif 'running' in str((a.get('activityType') or {}).get('typeKey','')).lower():index['skipped_metadata']+=1
    index['pending']=dedup(index['pending']+added)
    if len(raw)<PAGE:index['complete']=True
    else:index['offset']+=PAGE-OVERLAP

def update(client,db,base,today,cache=None):
    """One safe bounded batch. All 48 shards and index must already exist; compare update time.
    Retry queue and history cursor committed atomically with summary shards.
    """
    cache=cache or {};index_ref=base.document(INDEX);idx_snap=checked('INDEX_READ',index_ref.get)
    if not idx_snap.exists:raise SeedRequired('owner must seed index and fixed pool first')
    idx=read(idx_snap,empty_index())
    if idx.get('storage')!=STORAGE:raise SeedRequired('incompatible or unseeded fixed pool')
    idx={**idx,'parts':list(idx['parts']),'pending':list(idx['pending']),'retry':list(idx['retry']),'seen':dict(idx.get('seen',{}))}
    if idx.get('curve_revision')!=CURVE_REVISION:
        idx['curve_revision']=CURVE_REVISION;idx['offset']=0;idx['complete']=False;idx['rescan_after']=None;idx['skipped_metadata']=0
    if idx['complete'] and idx.get('rescan_after') and today.isoformat()>=idx['rescan_after']:
        idx['offset']=0;idx['complete']=False;idx['skipped_metadata']=0;idx['rescan_after']=None
    docs={};changed=set();done=[];fail=[];attempts=0;processed=0;has_power=False
    def shard(e):
        k=part(e)
        if k not in docs:
            ref=base.document(k);snap=checked('SHARD_READ',ref.get)
            if not snap.exists:raise SeedRequired('owner must seed every pool shard first')
            data=read(snap,{'schema':VERSION,'part':k,'activities':{}})
            if data.get('part')!=k:raise ValueError('invalid shard')
            docs[k]=(ref,snap,{**data,'activities':dict(data['activities'])})
        return k,docs[k][2]
    def todo(e):
        known=idx['seen'].get(e[0]);
        if known and known!=part(e):return False # preserve the first imported activity date if Garmin date changes
        k,data=shard(e);r=data['activities'].get(e[0],{});return r.get('v')!=VERSION or r.get('curve_revision')!=CURVE_REVISION
    def try_one(e):
        nonlocal attempts,processed,has_power
        if not todo(e):done.append(e[0]);return
        k,data=shard(e)
        if attempts>=MAX_RUN:return
        attempts+=1
        try:
            x=cache.get(e[0]);x=x if x and x.get('date')==e[1] and x.get('v')==VERSION and x.get('curve_revision')==CURVE_REVISION else None
            if x is None:x=analyse(decode_zip(client.download_activity(e[0],client.ActivityDownloadFormat.ORIGINAL)),*e)
            if x['id']!=e[0] or x['date']!=e[1]:raise ValueError('identity mismatch')
            old=data['activities'].get(e[0]);
            if old and old.get('date')!=x['date']:x['date']=old['date']
            if old and any(k not in x.get('curve',{}) for k in old.get('curve',{})):raise ValueError('reprocess would lose existing curve')
            new={**data,'activities':{**data['activities'],e[0]:x}};encode(new)
            docs[k]=(docs[k][0],docs[k][1],new);changed.add(k);done.append(e[0]);idx['seen'][e[0]]=k;processed+=1;has_power=has_power or bool(x.get('curve'))
            if k not in idx['parts']:idx['parts'].append(k)
        except Exception:fail.append(e)
    # Four recent FITs max before making progress on older history.
    for e in recent(client,today):
        if attempts>=4:break
        try_one(e)
    # Resume previous page before requesting at most two additional pages.
    retry_ids={r[0] for r in idx['retry']};done_ids=set(done);failed_ids={r[0] for r in fail}
    idx['pending']=[e for e in idx['pending'] if e[0] not in done_ids|failed_ids|retry_ids and todo(e)]
    pages=0
    while len(idx['pending'])<MAX_RUN-attempts and not idx['complete'] and pages<2:
        pending_page(client,idx);pages+=1
        idx['pending']=[e for e in idx['pending'] if e[0] not in done_ids|failed_ids|retry_ids and todo(e)]
    # Old failures are retried on subsequent days without monopolising the backfill.
    eligible=next((r for r in idx['retry'] if (today-datetime.fromisoformat(r[4]).date()).days>=min(7,max(1,r[3]))),None)
    if eligible and attempts<MAX_RUN:try_one(eligible[:3])
    for e in idx['pending']:
        if attempts>=MAX_RUN:break
        if e[0] not in set(done)|{q[0] for q in fail}:try_one(e)
    completed=set(done);failed={r[0] for r in fail}
    idx['pending']=[e for e in idx['pending'] if e[0] not in completed|failed]
    retry={r[0]:r for r in idx['retry'] if r[0] not in completed}
    for r in fail:
        prior=retry.get(r[0]);retry[r[0]]=[*r,1+(prior[3] if prior else 0),today.isoformat()]
    idx['retry']=list(retry.values());
    if idx['complete'] and not idx['pending'] and not idx.get('rescan_after'):idx['rescan_after']=(today+timedelta(days=30)).isoformat()
    idx['parts']=sorted(set(idx['parts']));idx['updated_at']=datetime.now(timezone.utc).isoformat();idx['last_run']={'download_attempts':attempts,'processed':processed,'pending_files':len(idx['pending'])+len(idx['retry'])}
    prior_phys=idx.get('physiology',[])
    # One rolling 90-day refresh and at most one older 90-day page per run.
    # This optional import does not alter the FIT cursor or completion semantics.
    hist_end=idx.get('physiology_cursor',(today-timedelta(days=90)).isoformat())
    if isinstance(hist_end,str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}',hist_end) and hist_end>=(today-timedelta(days=1095)).isoformat():
        readings,state,hist_ok=collect(client,today,prior_phys,hist_end)
        if hist_ok and state!='capacity':idx['physiology_cursor']=(datetime.fromisoformat(hist_end).date()-timedelta(days=90)).isoformat()
    else:readings,state=collect(client,today,prior_phys)
    idx['physiology'],idx['physiology_state']=readings,state
    try:encode(idx)
    except ValueError:
        idx['physiology'],idx['physiology_state']=prior_phys,'capacity'
        if hist_end:idx['physiology_cursor']=hist_end
        else:idx.pop('physiology_cursor',None)
    # Validate every payload before any write. Index and new/changed shards share one batch.
    changes=[(docs[k][0],docs[k][1],encode(docs[k][2])) for k in sorted(changed)]+[(index_ref,idx_snap,encode(idx))]
    batch=db.batch()
    for ref,snap,payload in changes:
        if not snap.exists:raise SeedRequired('private pool document missing')
        batch.update(ref,payload,option=db.write_option(last_update_time=snap.update_time))
    checked('BATCH_WRITE',batch.commit)
    for ref,_,payload in changes:
        if checked('VERIFY_READ',ref.get).get('payload')!=payload['payload']:raise ValueError('performance write unverified')
    return {'processed':processed,'power_available':has_power,'failed':len(fail),'pending':len(idx['pending'])+len(idx['retry']),'complete':idx['complete'] and not idx['pending'] and not idx['retry'],'physiology_state':idx.get('physiology_state'),'vo2_available':any(x.get('key')=='vo2' for x in idx['physiology']),'threshold_available':any(x.get('key','').startswith('garmin_lt_') for x in idx['physiology'])}
