"""Garmin FIT / directed hill intervals. No I/O except decoding a supplied ZIP."""
import io
import math
import statistics
import zipfile
from datetime import datetime, timezone

EARTH = 6371000.0
SEMICIRCLES = 180.0 / 2**31
SCHEMA = 1
TOLERANCE_M = 12.0
MAX_GAP_S = 5.0


def decode_zip(raw):
    from garmin_fit_sdk import Decoder, Stream
    if not isinstance(raw, bytes) or len(raw) > 32*1024*1024:
        raise ValueError("invalid download")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        matches = [i for i in z.infolist() if i.filename.lower().endswith(".fit") and not i.is_dir()]
        if len(matches) != 1 or matches[0].file_size > 64*1024*1024:
            raise ValueError("invalid archive")
        data = z.read(matches[0])
    decoder = Decoder(Stream.from_byte_array(data))
    if not decoder.check_integrity():
        raise ValueError("invalid FIT integrity")
    messages, errors = Decoder(Stream.from_byte_array(data)).read(convert_datetimes_to_dates=False)
    if errors or not messages:
        raise ValueError("invalid FIT decoding")
    return messages


def number(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def avg(xs):
    xs = [x for x in xs if number(x)]
    return round(statistics.mean(xs), 1) if xs else None


def records(messages):
    """Timestamp seconds (FIT epoch), coordinates degrees, optional metrics."""
    out = {}
    for r in messages.get("record_mesgs", []):
        t, lat, lon = (r.get(k) for k in ("timestamp", "position_lat", "position_long"))
        if not all(number(v) for v in (t, lat, lon)):
            continue
        lat, lon = lat*SEMICIRCLES, lon*SEMICIRCLES
        if abs(lat)>90 or abs(lon)>180:
            continue
        out[t] = {"t": t, "lat": lat, "lon": lon,
                  "hr": r.get("heart_rate"), "power": r.get("power")}
    return [out[t] for t in sorted(out)]


def interval_candidates(messages, points):
    """Only recorded short, uphill, active laps are candidates. No guessed laps."""
    laps = []
    for i, lap in enumerate(sorted(messages.get("lap_mesgs", []),
                                   key=lambda x: x.get("start_time", 0) or 0)):
        start, elapsed, timer, ascent, distance = (lap.get(k) for k in
            ("start_time", "total_elapsed_time", "total_timer_time", "total_ascent", "total_distance"))
        if not all(number(x) for x in (start, elapsed, timer, ascent, distance)):
            continue
        if lap.get("intensity") not in ("active", 0) or not (
            10 <= timer <= 180 and elapsed <= timer+5 and ascent >= 3 and 30<=distance<=600
        ):
            continue
        pp = [p for p in points if start <= p["t"] <= start+elapsed]
        if len(pp)<8 or max(b["t"]-a["t"] for a,b in zip(pp,pp[1:]))>MAX_GAP_S:
            continue
        laps.append({"lap":i+1, "seconds":round(timer,1), "distance_m":round(distance,1),
                     "ascent_m":round(ascent,1), "points":pp})
    return laps


def xy(lat, lon, origin):
    a, b = origin
    # Short local segments only; use shortest longitude difference.
    dl = (lon-b+180)%360-180
    return (EARTH*math.radians(dl)*math.cos(math.radians(a)), EARTH*math.radians(lat-a))


def distance(a,b):
    return math.hypot(a[0]-b[0], a[1]-b[1])


def reference(lap, name):
    """Private, compact reference: one directed trace, no home-to-hill route."""
    nodes=[]
    origin = (lap["points"][0]["lat"],lap["points"][0]["lon"])
    last=None
    for p in lap["points"]:
        q=xy(p["lat"],p["lon"],origin)
        if last is None or distance(q,last)>=2:
            nodes.append([round(p["lat"],6),round(p["lon"],6)])
            last=q
    if len(nodes)<6 or len(nodes)>181:
        return None
    pts=[xy(*p,nodes[0]) for p in nodes]
    length=sum(distance(a,b) for a,b in zip(pts,pts[1:]))
    if not 35<=length<=650:
        return None
    gates=[10.0,70.0] if length>=80 else [round(length*.15,1),round(length*.8,1)]
    return {"id":name,"nodes":nodes,"gates_m":gates,"length_m":round(length,1)}


def project(p, edges):
    best = None
    for a,b,l,d in edges:
        ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l
        z=max(0,min(l,(p[0]-a[0])*ux+(p[1]-a[1])*uy))
        q=(a[0]+z*ux,a[1]+z*uy)
        v=(distance(p,q),d+z)
        if best is None or v<best:
            best=v
    return best


def crossing(series, gate):
    for (a,sa,_,_),(b,sb,_,_) in zip(series,series[1:]):
        if sa<=gate<=sb and sb>sa and 0<b-a<=MAX_GAP_S:
            return a+(b-a)*(gate-sa)/(sb-sa)
    return None


def match(lap, ref):
    """Directed, continuous passage across two fixed gates. Reject reverse/sparse/ambiguous."""
    origin=ref["nodes"][0]
    nodes=[xy(*q,origin) for q in ref["nodes"]]
    edges=[]; acc=0
    for a,b in zip(nodes,nodes[1:]):
        l=distance(a,b)
        if l>.01:
            edges.append((a,b,l,acc));acc+=l
    if len(edges)<4:
        return None
    lo,hi=ref["gates_m"]
    if not 0<=lo<hi<=acc+0.2:
        return None
    series=[]
    for p in lap["points"]:
        err,s=project(xy(p["lat"],p["lon"],origin),edges)
        series.append((p["t"],s,err,p))
    if not series or series[0][1]>lo+1 or series[-1][1]<hi-1:
        return None
    a,b=crossing(series,lo),crossing(series,hi)
    if a is None or b is None or not 1<=b-a<=180:
        return None
    inside=[x for x in series if a<=x[0]<=b]
    # Check samples bracketing the gates too; reject a jump through the gates.
    indices=[i for i,x in enumerate(series) if a<=x[0]<=b]
    if len(indices)<5:
        return None
    checked=series[max(0,indices[0]-1):min(len(series),indices[-1]+2)]
    if max(x[2] for x in checked)>TOLERANCE_M:
        return None
    for x,y in zip(checked,checked[1:]):
        if not 0<y[0]-x[0]<=MAX_GAP_S or y[1]<x[1]-3 or y[1]-x[1]>12*(y[0]-x[0])+4:
            return None
    return {"lap":lap["lap"],"time_s":round(b-a,1),"distance_m":round(hi-lo,1),
            "hr":avg([x[3]["hr"] for x in inside]),"power":avg([x[3]["power"] for x in inside]),
            "gps_dev_m":round(max(x[2] for x in checked),1)}


def compare_activity(messages, refs):
    """Return new private candidates and a coordinate-free report.
    No activity is linked to a calendar; ambiguous matches remain unassigned.
    """
    pts=records(messages)
    laps=interval_candidates(messages,pts)
    refs=[dict(r) for r in refs]
    groups={}; unmatched=[]; ambiguous=0
    for lap in laps:
        hits=[(r["id"],m) for r in refs if (m:=match(lap,r)) is not None]
        if len(hits)==1:
            k,m=hits[0];groups.setdefault(k,[]).append(m)
        elif len(hits)>1:
            ambiguous+=1
        else:
            unmatched.append(lap)
    # A new reference needs repetition in the same activity, not merely an uphill lap.
    while unmatched:
        first,*rest=unmatched
        ref=reference(first, "C%04d"%(len(refs)+1))
        if not ref:
            unmatched=rest
            continue
        hit=[]; left=[]
        for lap in [first,*rest]:
            m=match(lap,ref)
            if m is None:
                if lap is not first: left.append(lap)
            else: hit.append(m)
        if len(hit)>=2 and len(refs)<40:
            refs.append(ref)
            groups[ref["id"]]=hit
            unmatched=left
        else:
            unmatched=rest
    out=[]
    for k,reps in groups.items():
        out.append({"segment_id":k,"segment_m":reps[0]["distance_m"],"reps":reps,
                    "mean_s":avg([r["time_s"] for r in reps]),
                    "mean_hr":avg([r["hr"] for r in reps]),"mean_power":avg([r["power"] for r in reps])})
    return refs, {"gps_samples":len(pts),"recorded_intervals":len(laps),
                  "ambiguous":ambiguous,"segments":out}

def lap_details(messages):
    """Aggregates for complete recorded work laps; no coordinates, no raw time series."""
    laps=sorted(messages.get("lap_mesgs",[]),key=lambda x:x.get("start_time",0) or 0)
    hr_samples=sorted((r["timestamp"],r["heart_rate"]) for r in messages.get("record_mesgs",[])
                      if number(r.get("timestamp")) and number(r.get("heart_rate")))
    def near(t):
        if not hr_samples or not number(t):return None
        a=min(hr_samples,key=lambda x:abs(x[0]-t))
        return round(a[1],1) if abs(a[0]-t)<=2 else None
    def val(row,k):
        v=row.get(k)
        return round(v,1) if number(v) else None
    out=[]
    for i,lap in enumerate(laps):
        start,elapsed,timer=(lap.get(k) for k in ("start_time","total_elapsed_time","total_timer_time"))
        if lap.get("intensity") not in ("active",0) or not (
            all(number(x) for x in (start,elapsed,timer)) and 10<=timer<=180 and elapsed<=timer+5
        ):
            continue
        cadence=lap.get("avg_running_cadence")
        frac=lap.get("avg_fractional_cadence")
        steps=round(2*(cadence+(frac if number(frac) else 0)),1) if number(cadence) else None
        recovery=hr_end=hr_after=drop=None
        if i+1<len(laps):
            nxt=laps[i+1]; ns=nxt.get("start_time"); nt=nxt.get("total_timer_time"); ne=nxt.get("total_elapsed_time")
            if nxt.get("intensity") in ("recovery","rest",4,1) and all(number(x) for x in (ns,nt,ne)) and abs(ns-(start+elapsed))<=3:
                recovery=round(nt,1)
                # Compare end of work and 60 s after recovery starts, only in a continuous recovery lap.
                if nt>=60 and ne<=nt+3:
                    hr_end=near(start+elapsed)
                    hr_after=near(ns+60)
                    if hr_end is not None and hr_after is not None:
                        drop=round(hr_end-hr_after,1)
        out.append({"lap":i+1,"seconds":round(timer,1),"distance_m":val(lap,"total_distance"),
          "ascent_m":val(lap,"total_ascent"),"power_w":val(lap,"avg_power"),
          "hr_avg":val(lap,"avg_heart_rate"),"hr_max":val(lap,"max_heart_rate"),
          "cadence_spm":steps,"recovery_s":recovery,"hr_end":hr_end,
          "hr_after_60":hr_after,"hr_drop_60":drop})
    # Limit storage; mark truncated instead of claiming complete history.
    session=(messages.get("session_mesgs") or [{}])[0]
    return {"details_version":2,"full_laps":out[:64],"details_count":len(out),
            "details_truncated":len(out)>64,
            "device_temp_c":val(session,"avg_temperature")}
