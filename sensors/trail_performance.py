"""Private, coordinate-free Trail Performance summaries from decoded Garmin FIT.
No network, no raw route/time series persisted. FIT record fields are optional.
"""
from collections import defaultdict
from math import floor, sqrt, isfinite
from statistics import median
from bisect import bisect_left
from .garmin_trail_fit import number

VERSION=1 # unchanged private container schema
CURVE_REVISION=2
DURATIONS=(5,10,15,20,30,45,60,120,180,300,420,600,720,900,1200,1800,2700,3600,5400,7200)
CP_DURATIONS=(180,420,720)
# Values beyond deliberately broad plausibility bounds are treated as missing,
# never as zero; zeros are preserved for power and speed when recorded.
RANGES={'power':(0,2000),'hr':(30,240),'speed':(0,15),'cadence':(0,300),'step':(0,3),'vo':(0,250),'gct':(50,1500),'alt':(-500,9000),'distance':(0,10000000),'grade':(-50,50)}
METRICS=('power','hr','speed','cadence','step','vo','gct')

def valid(v,key):
    lo,hi=RANGES[key]
    return float(v) if number(v) and lo<=v<=hi else None

def first(r,*keys):
    return next((r[k] for k in keys if k in r and number(r[k])),None)

def rnd(x,n=1):return round(x,n) if number(x) else None

def enum(v):return str(v).lower().replace(' ','_')

def identity(messages,ident):
    """A stable native recorder identity, not a sensor serial. Never group unknown/developer sources."""
    fi=(messages.get('file_id_mesgs') or [{}])[0]
    creator=next((x for x in messages.get('device_info_mesgs',[]) if x.get('device_index') in (0,'creator')), {})
    manufacturer=creator.get('manufacturer',fi.get('manufacturer'))
    product=creator.get('product',fi.get('product'))
    if product is None:product=creator.get('garmin_product',fi.get('garmin_product'))
    overrides=[x for x in messages.get('field_description_mesgs',[]) if (x.get('native_field_num')==7 and x.get('native_mesg_num') in (20,'record')) or 'power' in str(x.get('field_name','')).lower()]
    if manufacturer is None or product is None or overrides:
        return {'key':'unknown:'+str(ident),'label':'Origen no verificable · actividad aislada','comparable':False}
    # Device product, never serial number, user name, device address or GPS data.
    raw=f'{manufacturer}:{product}'
    import re
    key=re.sub(r'[^a-zA-Z0-9_:.\-]','_',raw)[:100]
    return {'key':'native:'+key,'label':'FIT nativo · '+str(manufacturer)[:25]+' '+str(product)[:40],'comparable':True}

def timer_spans(messages):
    events=[]
    for r in messages.get('event_mesgs',[]):
        if r.get('event') not in ('timer',0) or not number(r.get('timestamp')):continue
        et=enum(r.get('event_type'))
        if et in ('start','0'):events.append((float(r['timestamp']),True))
        elif et in ('stop','stop_all','stop_disable','stop_disable_all','1','4','8','9'):events.append((float(r['timestamp']),False))
    return sorted(events)

def motion(r,session_type):
    value=enum(r.get('activity_type'))
    if value in ('running','run','1'):return 'run'
    if value in ('walking','walk','hiking','6'):return 'walk'
    if 'walk' in session_type or 'hik' in session_type:return 'walk'
    return 'unknown' # FIT session sport is NOT proof of running at each sample.

def prepare(messages,kind):
    # Timestamp FIT epoch, integer seconds. Duplicate timestamps are fused only via
    # first available metric; conflicting values are dropped for that field.
    groups={}
    for raw in messages.get('record_mesgs',[]):
        t=raw.get('timestamp')
        if not number(t) or t<0 or t!=int(t):continue
        r={'t':int(t),'power':valid(raw.get('power'),'power'),'hr':valid(raw.get('heart_rate'),'hr'),
           'speed':valid(first(raw,'enhanced_speed','speed'),'speed'), 'alt':valid(first(raw,'enhanced_altitude','altitude'),'alt'),
           'distance':valid(raw.get('distance'),'distance'), 'step':valid((raw.get('step_length')/1000 if number(raw.get('step_length')) else None),'step'),
           'vo':valid(raw.get('vertical_oscillation'),'vo'),'gct':valid(raw.get('stance_time'),'gct'),
           'grade_raw':valid(raw.get('grade'),'grade'),'motion':motion(raw,kind),
           'gps_ok':number(raw.get('position_lat')) and number(raw.get('position_long')) and abs(raw['position_lat'])<=2**30 and abs(raw['position_long'])<=2**31}
        cadence=raw.get('cadence');frac=raw.get('fractional_cadence')
        # FIT running cadence is cycles/min; convert to steps/min (FIT lap equivalent).
        r['cadence']=valid(2*(cadence+(frac if number(frac) else 0)) if number(cadence) else None,'cadence')
        if t in groups:
            old=groups[t]
            for k,v in r.items():
                if k=='t':continue
                if v!=old.get(k):old[k]=None if k!='motion' else 'unknown'
        else:groups[t]=r
    rows=[groups[t] for t in sorted(groups)]
    for i in range(1,len(rows)-1):
        a,r,b=rows[i-1:i+2]
        if r['power'] is not None and r['power']>1500 and all(x['power'] is not None and x['power']<500 for x in (a,b)) and b['t']-a['t']<=4:
            r['power']=None  # isolated extreme outlier, not a sustained sprint
    # Smoothed grade from elevation/distance over a centered ~30m baseline.
    # Only use a monotonic contiguous distance sequence; no grade across paused/gapped data.
    out=[];block=[]
    events=timer_spans(messages);e=0;active=not events or events[0][1] is False
    for a,b in zip(rows,rows[1:]):
        while e<len(events) and events[e][0]<=a['t']:
            active=events[e][1];e+=1
        inside=e<len(events) and events[e][0]<b['t']
        # An event exactly at b is a valid interval endpoint; a timer
        # transition inside the interval is ambiguous and splits the block.
        if active and not inside and 1<=b['t']-a['t']<=5:
            if not block:block=[a,b]
            elif block[-1]['t']==a['t']:block.append(b)
            else:out.append(block);block=[a,b]
        else:
            if block:out.append(block)
            block=[]
    if block:out.append(block)
    bins=[]
    for block in out:
        # derive grade independently per contiguous monotone distance/altitude segment
        runs=[];s=[]
        for r in block:
            if r['distance'] is None or r['alt'] is None or (s and (r['distance']<s[-1]['distance'] or r['distance']-s[-1]['distance']>20*(r['t']-s[-1]['t']))):
                if s:runs.append(s);s=[]
            if r['distance'] is not None and r['alt'] is not None:s.append(r)
        if s:runs.append(s)
        for seq in runs:
            ds=[r['distance'] for r in seq]
            for i,r in enumerate(seq):
                left=max(0,bisect_left(ds,ds[i]-15)-1);right=min(len(ds)-1,bisect_left(ds,ds[i]+15))
                delta=ds[right]-ds[left]
                if delta>=20 and seq[right]['t']-seq[left]['t']<=60:
                    r['grade']=valid(100*(seq[right]['alt']-seq[left]['alt'])/delta,'grade')
        # Split integer-second continuity at active timer boundaries and gaps.
        bb=[]
        for a,b in zip(block,block[1:]):
            dt=b['t']-a['t']
            if not 1<=dt<=5:
                if bb:bins.append(bb);bb=[]
                continue
            # distance-derived speed only when valid; raw enhanced speed preferred
            sp=a['speed']
            if sp is None and a['distance'] is not None and b['distance'] is not None:
                sp=valid((b['distance']-a['distance'])/dt,'speed')
            for j in range(dt):
                grade=a.get('grade');method='calculated' if grade is not None else 'recorded' if a['grade_raw'] is not None else None
                q={**a,'t':a['t']+j,'dt':dt,'speed':sp,'grade':grade if grade is not None else a['grade_raw'],'grade_method':method}
                bb.append(q)
        if bb:bins.append(bb)
    return rows,bins, bool(events)

def ranges(block,predicate):
    start=0
    for i,r in enumerate(block):
        if not predicate(r):
            if i>start:yield block[start:i]
            start=i+1
    if start<len(block):yield block[start:]

def prefix(block,key):
    s=[0.0];n=[0]
    for r in block:
        v=r.get(key);ok=number(v);s.append(s[-1]+(v if ok else 0));n.append(n[-1]+int(ok))
    return s,n

def average(pr,a,b,quality=.8):
    s,n=pr;count=n[b]-n[a];return rnd((s[b]-s[a])/count) if count and count>=quality*(b-a) else None

def best_windows(bins,durations,flat_only=False,hill_only=False):
    best={}
    for dur in durations:
        gap=2 if dur<=30 else 5
        for block in bins:
            for seq in ranges(block,lambda r:r['power'] is not None and r['dt']<=gap and r['motion']!='walk' and (not flat_only or (r.get('grade_method')=='calculated' and number(r.get('grade')) and -3<=r['grade']<3)) and (not hill_only or (r.get('grade_method')=='calculated' and number(r.get('grade')) and 3<=r['grade']<25))):
                if len(seq)<dur:continue
                p,_=prefix(seq,'power');i=max(range(len(seq)-dur+1),key=lambda j:p[j+dur]-p[j]);v=(p[i+dur]-p[i])/dur
                if v<=0 or (dur in best and v<=best[dur]['p']):continue
                stop=i+dur;g=prefix(seq,'grade');h=prefix(seq,'hr');s=prefix(seq,'speed')
                best[dur]={'p':v,'hr':average(h,i,stop),'g':average(g,i,stop),'speed':average(s,i,stop),
                           'max_gap':max(r['dt'] for r in seq[i:stop]),'mode':'run' if all(r['motion']=='run' for r in seq[i:stop]) else 'unknown'}
    return {str(d):{**x,'p':rnd(x['p'])} for d,x in best.items()}

def stats(bins):
    # Sums/counts by integer-grade and motion mode, allowing reclassification
    # without reproducing routes. Missing readings never contribute to a metric.
    terr={};totals={};hist=defaultdict(int);unclassified=0
    for block in bins:
        for q in block:
            for m in METRICS:
                if number(q.get(m)):
                    t=totals.setdefault(m,[0.0,0]);t[0]+=q[m];t[1]+=1
            if number(q.get('power')) and q['motion']!='walk':hist[int(round(q['power']))]+=1
            g=q.get('grade')
            if g is None:unclassified+=1;continue
            k=(floor(g),q['motion']);v=terr.setdefault(k,{'s':0,'m':{},'dz':0.0,'dzs':0})
            v['s']+=1
            for m in METRICS:
                if number(q.get(m)):
                    t=v['m'].setdefault(m,[0.0,0]);t[0]+=q[m];t[1]+=1
            if number(q.get('speed')) and g>0:
                v['dz']+=q['speed']*g/100;v['dzs']+=1
    output=[]
    for (g,m),v in sorted(terr.items()):
        # grade strata, seconds, metric [weighted sum, valid seconds], inferred ascent
        output.append([g,m,v['s'],{k:[rnd(t[0],3),t[1]] for k,t in v['m'].items()},rnd(v['dz'],3),v['dzs']])
    return output,{k:[rnd(t[0],3),t[1]] for k,t in totals.items()},sorted(hist.items()),unclassified

def efficiency(bins,kind):
    if 'running' not in kind:return []
    output=[];size=1200
    for label,lo,hi in [('flat',-3,3),('up',3,8),('steep',8,15)]:
        candidate=None
        for block in bins:
            for seq in ranges(block,lambda r:r['motion']!='walk' and r['dt']<=5 and r.get('grade_method')=='calculated' and number(r.get('grade')) and lo<=r['grade']<hi and number(r.get('power')) and r['power']>0 and number(r.get('hr')) and number(r.get('speed')) and r['speed']>.2):
                if len(seq)<size:continue
                # Non-overlapping windows plus terminal window; select lowest variation,
                # not the most favorable drift. Same fixed 20-minute length.
                starts=set(range(0,len(seq)-size+1,300))|{len(seq)-size}
                for i in sorted(starts):
                    q=seq[i:i+size];p=sum(x['power'] for x in q)/size;speed=sum(x['speed'] for x in q)/size
                    cv=sqrt(sum((x['power']-p)**2 for x in q)/size)/p;sv=sqrt(sum((x['speed']-speed)**2 for x in q)/size)/speed
                    if cv>.10 or sv>.15 or (candidate and cv>=candidate[0]):continue
                    h=sum(x['hr'] for x in q)/size;half=[]
                    for part in (q[:size//2],q[size//2:]):half.append(sum(x['power'] for x in part)/sum(x['hr'] for x in part))
                    candidate=(cv,{'band':label,'s':size,'power':rnd(p),'hr':rnd(h),'speed':rnd(speed,3),'grade':rnd(sum(x['grade'] for x in q)/size),'ratio':rnd(p/h,3),'drift':rnd(100*(half[0]-half[1])/half[0],2),'cv':rnd(cv*100,2),'mode':'run' if all(x['motion']=='run' for x in q) else 'unknown'})
        if candidate:output.append(candidate[1])
    return output

def analyse(messages,ident,day,kind):
    rows,bins,timer=prepare(messages,kind)
    source=identity(messages,ident)
    session=(messages.get('session_mesgs') or [{}])[0]
    profile=(messages.get('user_profile_mesgs') or [{}])[0]
    weight=profile.get('weight');weight=rnd(weight) if number(weight) and 20<=weight<=250 else None
    terrain,total,hist,unknown=stats(bins)
    is_run='running' in kind
    seconds=sum(len(x) for x in bins);timer_s=session.get('total_timer_time');elapsed_s=session.get('total_elapsed_time')
    ambiguous_timer=(not timer and ((number(timer_s) and seconds>timer_s+5) or (number(timer_s) and number(elapsed_s) and elapsed_s>timer_s+5)))
    mixed=len({enum(x.get('sport')) for x in messages.get('session_mesgs',[]) if x.get('sport') is not None})>1
    usable=is_run and not ambiguous_timer and not mixed
    curve=best_windows(bins,DURATIONS) if usable else {}
    cp=best_windows(bins,CP_DURATIONS,flat_only=True) if usable and 'treadmill' not in kind and source['comparable'] else {}
    temp=session.get('avg_temperature');temp=rnd(temp) if number(temp) and -30<=temp<=60 else None
    dist=session.get('total_distance');measured_dist=valid(dist,'distance');sp=total.get('speed',[0,0]);dist_calc=sp[0] if seconds>0 and sp[1]>=.9*seconds else None
    alt=[r['alt'] for r in rows if r['alt'] is not None];asc=session.get('total_ascent');desc=session.get('total_descent')
    activity={'distance_m':rnd(measured_dist if measured_dist is not None else dist_calc),'distance_source':'FIT sesión' if measured_dist is not None else 'Integración de velocidad' if dist_calc is not None else None,'ascent_m':rnd(asc) if number(asc) and 0<=asc<=100000 else None,'descent_m':rnd(desc) if number(desc) and 0<=desc<=100000 else None,'alt_min_m':rnd(min(alt)) if alt else None,'alt_max_m':rnd(max(alt)) if alt else None}
    # Coordinate-free. GPS is read only by the existing hill match; do not copy raw positions.
    return {'v':VERSION,'curve_revision':CURVE_REVISION,'hr_max_recorded':rnd(max((r['hr'] for r in rows if r['hr'] is not None),default=None)),'hill_curve':best_windows(bins,(30,60,180,300),hill_only=True) if usable else {},'id':str(ident),'date':day,'type':kind,'source':source,'weight_kg':weight,'weight_source':'FIT user_profile (ajuste del dispositivo)' if weight else None,
            'records':len(rows),'gps_samples':sum(bool(r.get('gps_ok')) for r in rows),'seconds':seconds,'timer_events':timer,'quality':'paused_without_events' if ambiguous_timer else 'mixed_sport' if mixed else 'ok','grade_missing_s':unknown,'grade_recorded_s':sum(q['grade_method']=='recorded' for b in bins for q in b),'curve':curve,'cp':cp,'terrain':terrain,'metrics':total,'power_hist':hist,'eff':efficiency(bins,kind) if usable else [],'temperature':temp,'activity':activity}
