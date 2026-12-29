import unittest
from datetime import date
from sensors.garmin_trail_fit import compare_activity, match, interval_candidates, records, SEMICIRCLES, lap_details
from sensors.garmin_trail_ingest import choose, process, dumps, load, write_both
from unittest.mock import patch

def make_activity(offset=0, backwards=False, sparse=False, y=0, timings=(30,32,31)):
    # Deliberately fictitious equatorial geometry, not an actual user track.
    out={"record_mesgs":[],"lap_mesgs":[]}
    t=1000
    for duration in timings:
        step=6 if sparse else 1
        for sec in list(range(0,duration,step))+[duration]:
            x=100*sec/duration
            if backwards:x=100-x
            r={"timestamp":t+sec,"position_lat":round((y/111194.9)/SEMICIRCLES),
               "position_long":round(((x+offset)/111194.9)/SEMICIRCLES),"heart_rate":135,"power":350}
            out["record_mesgs"].append(r)
        out["lap_mesgs"].append({"start_time":t,"total_elapsed_time":duration,"total_timer_time":duration,
            "total_distance":100,"total_ascent":5,"intensity":"active"})
        t+=duration+90
    return out

class TrailTest(unittest.TestCase):
    def test_repeated_and_cross_day(self):
        refs, r=compare_activity(make_activity(),[])
        self.assertEqual(len(refs),1)
        self.assertEqual(len(r["segments"][0]["reps"]),3)
        self.assertEqual(r["segments"][0]["segment_m"],60)
        self.assertAlmostEqual(r["segments"][0]["reps"][0]["time_s"],18,delta=.4)
        after,r2=compare_activity(make_activity(offset=2,timings=(24,25,26)),refs)
        self.assertEqual(len(after),1)
        self.assertEqual(r["segments"][0]["segment_id"],r2["segments"][0]["segment_id"])
        self.assertLess(r2["segments"][0]["mean_s"],r["segments"][0]["mean_s"])
        self.assertNotIn("nodes",str(r2))
        self.assertNotIn("position_lat",str(r2))
    def test_reverse_parallel_sparse(self):
        refs,_=compare_activity(make_activity(),[])
        for a in (make_activity(backwards=True),make_activity(y=40),make_activity(sparse=True)):
            laps=interval_candidates(a,records(a))
            self.assertFalse(any(match(l,refs[0]) for l in laps))
        self.assertFalse(interval_candidates(make_activity(sparse=True),records(make_activity(sparse=True))))
    def test_unrelated_and_single(self):
        refs,r=compare_activity(make_activity(timings=(30,)),[])
        self.assertEqual(refs,[])
        self.assertEqual(r["segments"],[])
    def test_missing_and_rest(self):
        a=make_activity()
        a["lap_mesgs"][0]["intensity"]="rest"
        del a["lap_mesgs"][1]["total_ascent"]
        refs,r=compare_activity(a,[])
        self.assertEqual(r["recorded_intervals"],1)
        self.assertEqual(refs,[])
    def test_ambiguous(self):
        refs,_=compare_activity(make_activity(),[])
        _,r=compare_activity(make_activity(),[refs[0],{**refs[0],"id":"C0002"}])
        self.assertEqual(r["ambiguous"],3)
        self.assertFalse(r["segments"])
    def test_idempotent_and_partial(self):
        class Fake:
            class ActivityDownloadFormat: ORIGINAL=1
            def get_activities_by_date(self,*_):
                return [{"activityId":1,"activityType":{"typeKey":"trail_running"}},
                        {"activityId":2,"activityType":{"typeKey":"walking"}},
                        {"activityId":3,"activityType":{"typeKey":"strength_training"}}]
            def download_activity(self,i,fmt):
                if i=="2":raise RuntimeError("private message")
                return b"mock"
        f=Fake()
        selected=choose(f,{},date(2026,1,1))
        self.assertEqual({i for i,_ in selected},{"1","2"})
        with patch("sensors.garmin_trail_ingest.decode_zip",return_value=make_activity()):
            refs,reports,ok,bad=process(f,[],{},selected)
        self.assertEqual((ok,bad),(1,1))
        self.assertEqual(set(reports),{"1"})
        self.assertEqual([i for i,_ in choose(f,reports,date(2026,1,1))],["2"])
        self.assertNotIn("nodes",dumps({"activities":reports})["payload"])

    def test_seed_required_and_update_only(self):
        class Snapshot:
            def __init__(self, exists):
                self.exists=exists; self.update_time=42
        class Doc:
            def __init__(self): self.data={}
            def get(self): return self.data
        class Batch:
            def __init__(self): self.ops=[]; self.committed=False
            def update(self,ref,payload,option): self.ops.append((ref,payload,option))
            def commit(self):
                self.committed=True
                for ref,payload,_ in self.ops: ref.data=payload
        class DB:
            def __init__(self): self.b=Batch()
            def batch(self): return self.b
            def write_option(self,last_update_time): return last_update_time
        with self.assertRaises(ValueError): load(Snapshot(False),{})
        db=DB(); ref=Doc(); report=Doc()
        with self.assertRaises(ValueError): write_both(db,ref,report,Snapshot(True),Snapshot(False),[],{})
        self.assertFalse(db.b.committed)
        db=DB()
        write_both(db,ref,report,Snapshot(True),Snapshot(True),[],{})
        self.assertTrue(db.b.committed)
        self.assertEqual([(r,opt) for r,_,opt in db.b.ops],[(ref,42),(report,42)])
        self.assertIn('segments',ref.data['payload'])
        self.assertIn('activities',report.data['payload'])

    def test_full_lap_and_recovery(self):
        msg={"lap_mesgs":[
            {"start_time":100,"total_timer_time":30,"total_elapsed_time":30,"total_distance":100,"avg_running_cadence":85,"avg_fractional_cadence":.5,"intensity":"active","avg_power":350,"avg_heart_rate":135},
            {"start_time":130,"total_timer_time":90,"total_elapsed_time":90,"intensity":"recovery"},
            {"start_time":220,"total_timer_time":30,"total_elapsed_time":30,"intensity":"active","total_distance":95}],
            "record_mesgs":[{"timestamp":130,"heart_rate":150},{"timestamp":190,"heart_rate":125}]}
        result=lap_details(msg)
        self.assertEqual(result["details_count"],2)
        a,b=result["full_laps"]
        self.assertEqual(a["seconds"],30)
        self.assertEqual(a["cadence_spm"],171)
        self.assertEqual(a["hr_drop_60"],25)
        self.assertIsNone(b["hr_drop_60"])
        self.assertIsNone(b["power_w"])
        self.assertNotIn("position_lat",str(result))

    def test_enrichment_preserves_previous_segment_aggregates(self):
        class Fake:
            class ActivityDownloadFormat: ORIGINAL=1
            def get_activities_by_date(self,*_):return [{"activityId":1,"activityType":{"typeKey":"trail_running"}}]
            def download_activity(self,i,fmt): return b"mock"
        f=Fake(); old={"1":{"activity_id":"1","date":"2026-01-01","type":"trail_running","segments":[{"segment_id":"C0001","mean_s":17}],"gps_samples":50}}
        refs=[{"id":"C0001"}]
        selected=choose(f,old,date(2026,1,1))
        self.assertEqual(len(selected),1)
        with patch("sensors.garmin_trail_ingest.decode_zip",return_value=make_activity()):
            next_ref,reports,ok,bad=process(f,refs,old,selected)
        self.assertEqual((ok,bad),(1,0))
        self.assertEqual(refs,next_ref)
        self.assertEqual(reports["1"]["segments"],old["1"]["segments"])
        self.assertEqual(reports["1"]["gps_samples"],50)
        self.assertEqual(reports["1"]["details_version"],2)
        self.assertEqual(choose(f,reports,date(2026,1,1)),[])

if __name__=="__main__":
    unittest.main()
