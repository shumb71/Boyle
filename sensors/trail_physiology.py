"""Whitelist-only Garmin estimates. Never persist full upstream response or identifiers."""
from datetime import date,timedelta
from math import isfinite

def numeric(v,lo,hi):
    return float(v) if type(v) in (float,int) and isfinite(v) and lo<=v<=hi else None

def day(v):
    try:
        return date.fromisoformat(v).isoformat() if isinstance(v,str) and len(v)==10 else None
    except ValueError:return None

def values(response):
    # Only known wrappers; no recursive collection of arbitrary user fields.
    if isinstance(response,list):return [r for r in response if isinstance(r,dict)]
    if isinstance(response,dict):
        for k in ('data','values','items'):
            if isinstance(response.get(k),list):return values(response[k])
        return [response]
    return []

LIMITS={'vo2':(10,100),'garmin_lt_hr':(30,240),'garmin_lt_power':(20,1500),'garmin_lt_pace':(100,1200)}
def collect(client,today,prior,historical_end=None):
    """Bounded rolling window, old records retained. No unit guesses for speed."""
    start=(today-timedelta(days=89)).isoformat();end=today.isoformat()
    result={}
    for r in prior if isinstance(prior,list) else []:
        if not isinstance(r,dict) or r.get('key') not in LIMITS:continue
        k=r['key'];d=day(r.get('date'));v=numeric(r.get('value'),*LIMITS[k])
        if d and d<=end and v is not None:result[k,d]={'key':k,'date':d,'value':v,'source':'Garmin Connect · estimación'}
    prior_keys=set(result)
    def put(k,d,v):
        d=day(d);v=numeric(v,*LIMITS[k])
        if d and d<=end and v is not None:result[k,d]={'key':k,'date':d,'value':round(v,2),'source':'Garmin Connect · estimación'}
    def vo2(raw):
        for r in values(raw):
            g=r.get('generic')
            if not isinstance(g,dict):continue # reject cycling and ambiguous records
            put('vo2',g.get('calendarDate') or r.get('calendarDate'),g.get('vo2MaxPreciseValue',g.get('vo2MaxValue')))
    def threshold(raw):
        if not isinstance(raw,dict):return
        for field,k in [('heart_rate','garmin_lt_hr'),('power','garmin_lt_power')]:
            for r in values(raw.get(field)):
                sport=r.get('sport')
                if sport is not None and str(sport).lower()!='running':continue
                put(k,r.get('calendarDate'),r.get('value'))
        for r in values(raw.get('speed')):
            v=numeric(r.get('value'),.5,10);unit=r.get('unit')
            if v is not None and unit in ('m/s','mps','METERS_PER_SECOND'):put('garmin_lt_pace',r.get('calendarDate'),1000/v)
    ok=0
    for func,parser in [
        (lambda:client.get_max_metrics_range(start,end,sport='running'),vo2),
        (lambda:client.get_max_metrics_latest(end),vo2),
        (lambda:client.get_lactate_threshold(latest=False,start_date=start,end_date=end),threshold)]:
        try:parser(func());ok+=1
        except Exception:pass # optional: never interrupt FIT processing; no payload logging
    hist_ok=False
    if isinstance(historical_end,str) and day(historical_end) and historical_end<start:
        stop=date.fromisoformat(historical_end);begin=(stop-timedelta(days=89)).isoformat()
        n=0
        for func,parser in [
            (lambda:client.get_max_metrics_range(begin,historical_end,sport='running'),vo2),
            (lambda:client.get_lactate_threshold(latest=False,start_date=begin,end_date=historical_end),threshold)]:
            try:parser(func());n+=1
            except Exception:pass
        hist_ok=n==2
    # Retain previously imported records; cap additions rather than evicting historical records.
    rows=sorted(result.values(),key=lambda x:(x['date'],x['key']))
    if len(rows)>3200:
        kept=sorted((r for r in rows if (r['key'],r['date']) in prior_keys),key=lambda x:(x['date'],x['key']))
        additions=[r for r in rows if (r['key'],r['date']) not in prior_keys]
        rows=sorted(kept+additions[-max(0,3200-len(kept)):],key=lambda x:(x['date'],x['key'])) if len(kept)<3200 else kept
        state='capacity'
    else:state='available' if rows and ok else 'retained' if rows else 'unavailable' if ok else 'unverified'
    return (rows,state,hist_ok) if historical_end is not None else (rows,state)
