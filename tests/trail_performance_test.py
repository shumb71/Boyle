import datetime,json,unittest,copy
from unittest.mock import patch
from sensors.trail_performance import analyse,prepare,DURATIONS
from sensors.trail_performance_ingest import update,part,entry,enabled,INDEX,empty_index,pool_part,SHARDS,SeedRequired,encode

def fixture(n=1301,step=1,power=lambda t:300,hr=lambda t:140,grade=0,kind='running',start=1000):
    return {'file_id_mesgs':[{'manufacturer':'garmin','garmin_product':'test_epix','serial_number':123456}],
            'session_mesgs':[{'sport':'running','total_timer_time':n-1,'total_elapsed_time':n-1,'avg_temperature':20}],
            'user_profile_mesgs':[{'weight':80}],
            'event_mesgs':[{'event':'timer','event_type':'start','timestamp':start},{'event':'timer','event_type':'stop_all','timestamp':start+n-1}],
            'record_mesgs':[{'timestamp':start+t,'power':power(t),'heart_rate':hr(t),'enhanced_speed':3,'cadence':85,'fractional_cadence':.5,'distance':t*3,'enhanced_altitude':200+t*3*grade/100,'activity_type':kind,'step_length':1200,'vertical_oscillation':80,'stance_time':220,'position_lat':123,'position_long':456} for t in range(0,n,step)]}

def a(msg,ident='1',kind='trail_running'):return analyse(msg,ident,'2026-12-31',kind)

class PerformanceTest(unittest.TestCase):
    def test_constant_duration_dynamics_grade_and_no_gps(self):
        x=a(fixture(3601));self.assertEqual(x['seconds'],3600);self.assertEqual(set(x['curve']),{str(d) for d in DURATIONS if d<=3600});self.assertEqual(x['curve']['3600']['p'],300);self.assertEqual(x['curve']['5']['hr'],140);self.assertEqual(x['weight_kg'],80);self.assertEqual(x['metrics']['cadence'][0]/x['metrics']['cadence'][1],171);self.assertEqual(x['metrics']['step'][0]/x['metrics']['step'][1],1.2);self.assertEqual(x['eff'][0]['drift'],0);self.assertEqual(x['eff'][0]['power'],300);self.assertEqual(x['cp']['420']['p'],300);self.assertEqual(x['gps_samples'],3601)
        for forbidden in ('position_lat','position_long','serial_number','123456','nodes'):self.assertNotIn(forbidden,json.dumps(x))
    def test_extended_and_hill(self):
        x=a(fixture(7201));self.assertEqual(set(x['curve']),{str(d) for d in DURATIONS});self.assertEqual(x['curve']['7200']['p'],300);self.assertEqual(x['curve_revision'],2);self.assertEqual(x['hr_max_recorded'],140)
        y=a(fixture(601,grade=7));self.assertIn('30',y['hill_curve']);self.assertAlmostEqual(y['hill_curve']['30']['g'],7,1);self.assertFalse(y['cp'])
    def test_exact_best_windows(self):
        x=a(fixture(61,power=lambda t:400 if 20<=t<25 else 200));self.assertEqual(x['curve']['5']['p'],400);self.assertEqual(x['curve']['10']['p'],300);self.assertAlmostEqual(x['curve']['30']['p'],233.3,1)
    def test_pauses_and_missing(self):
        f=fixture(61);f['event_mesgs'] += [{'event':'timer','event_type':'stop','timestamp':1015},{'event':'timer','event_type':'start','timestamp':1040}];x=a(f);self.assertNotIn('30',x['curve']);self.assertIn('10',x['curve']);self.assertLess(x['seconds'],40)
        f=fixture(61);f['record_mesgs'][30]['power']=None;x=a(f);self.assertNotIn('60',x['curve']);self.assertEqual(x['curve']['5']['p'],300)
        f=fixture(61);f['event_mesgs']=[];f['session_mesgs'][0]['total_timer_time']=20;x=a(f);self.assertEqual(x['quality'],'paused_without_events');self.assertFalse(x['curve'])
    def test_smart_recording_no_short_window(self):
        f=fixture(121,step=3);x=a(f);self.assertNotIn('5',x['curve']);self.assertNotIn('30',x['curve']);self.assertEqual(x['curve']['60']['p'],300);self.assertEqual(x['curve']['60']['max_gap'],3)
    def test_grade_and_walk(self):
        x=a(fixture(1301,grade=9,kind='walking'),kind='walking');self.assertFalse(x['curve']);self.assertTrue(any(8<=t[0]<=10 and t[1]=='walk' for t in x['terrain']));self.assertFalse(x['eff'])
        f=fixture(61);[r.pop('enhanced_altitude') for r in f['record_mesgs']];[r.update({'grade':7}) for r in f['record_mesgs']];x=a(f);self.assertEqual(x['grade_recorded_s'],60);self.assertEqual(x['curve']['5']['g'],7);self.assertFalse(x['cp'])
    def test_no_fake_power_or_weight_device_separation(self):
        f=fixture(61,power=lambda t:None);f.pop('user_profile_mesgs');x=a(f);self.assertFalse(x['curve']);self.assertIsNone(x['weight_kg']);f['field_description_mesgs']=[{'native_mesg_num':20,'native_field_num':7}];x=a(f);y=a(f,'2');self.assertFalse(x['source']['comparable']);self.assertNotEqual(x['source']['key'],y['source']['key'])
    def test_outlier_duplicate_and_drift(self):
        f=fixture(61,power=lambda t:1800 if t==20 else 200);x=a(f);self.assertEqual(x['curve']['5']['p'],200);dup=copy.deepcopy(f['record_mesgs'][7]);dup['power']=1900;f['record_mesgs'].append(dup);x=a(f);self.assertEqual(x['curve']['5']['p'],200)
        x=a(fixture(1301,hr=lambda t:130 if t<650 else 145));self.assertGreater(x['eff'][0]['drift'],0)

class Snap:
    def __init__(self,data=None):self.data=data;self.exists=data is not None;self.update_time=id(data)
    def get(self,k):return self.data[k]
class Doc:
    def __init__(self,db,k):self.db=db;self.k=k
    def get(self):return Snap(self.db.data.get(self.k))
class Batch:
    def __init__(self,db):self.db=db;self.ops=[]
    def update(self,ref,payload,option):assert ref.get().exists;self.ops.append((ref.k,payload))
    def create(self,ref,payload):raise AssertionError('service must never create')
    def commit(self):self.db.data.update(self.ops)
class DB:
    def __init__(self):self.data={}
    def document(self,k):return Doc(self,k)
    def batch(self):return Batch(self)
    def write_option(self,last_update_time):return last_update_time
class Garmin:
    class ActivityDownloadFormat:ORIGINAL=1
    def __init__(self):self.downloaded=[];self.fail={'3'}
    def get_activities_by_date(self,*_):return [dict(activityId=1,activityType={'typeKey':'trail_running'},startTimeLocal='2026-12-31 10:00:00')]
    def get_activities(self,start,limit):return [dict(activityId=i,activityType={'typeKey':'running'},startTimeLocal='2025-11-01 10:00:00') for i in range(2,12)][start:start+limit]
    def download_activity(self,i,fmt):
        self.downloaded.append(i)
        if i in self.fail:raise ValueError('synthetic failure')
        return b'fake'
class ImportTest(unittest.TestCase):
    def test_backfill_bounded_retry_and_no_duplicates(self):
        g=Garmin();db=DB();db.data['garmin_fit_report']={'payload':'legacy'};today=datetime.date(2026,12,31)
        with self.assertRaises(SeedRequired):update(g,db,db,today)
        self.assertEqual(g.downloaded,[])
        for j in range(SHARDS):
            k=pool_part(j);db.data[k]=encode({'schema':1,'part':k,'activities':{}})
        db.data[INDEX]=encode(empty_index())
        with patch('sensors.trail_performance_ingest.decode_zip',return_value=fixture(61)):
            r=update(g,db,db,today);self.assertLessEqual(len(g.downloaded),8);self.assertEqual(r['failed'],1);self.assertTrue(r['power_available']);self.assertEqual(db.data['garmin_fit_report']['payload'],'legacy');self.assertEqual(len(db.data),SHARDS+2)
            g.fail.clear();r=update(g,db,db,today+datetime.timedelta(days=1));self.assertEqual(r['failed'],0)
            idx=json.loads(db.data[INDEX]['payload']);self.assertEqual(len(idx['seen']),11);self.assertTrue(r['complete']);before=len(g.downloaded);update(g,db,db,today+datetime.timedelta(days=2));self.assertEqual(len(g.downloaded),before)
            rows=[r for k in idx['parts'] for r in json.loads(db.data[k]['payload'])['activities']];self.assertEqual(len(rows),len(set(rows)));self.assertEqual(set(rows),{str(i) for i in range(1,12)})
    def test_upgrade_v1_preserves_pool_and_history(self):
        g=Garmin();g.fail.clear();db=DB();today=datetime.date(2026,12,31)
        for j in range(SHARDS):
            k=pool_part(j);db.data[k]=encode({'schema':1,'part':k,'activities':{}})
        old=a(fixture(61),'1');old.pop('curve_revision');k=part(['1',old['date'],old['type']]);db.data[k]=encode({'schema':1,'part':k,'activities':{'1':old}})
        idx=empty_index();idx.update({'parts':[k],'seen':{'1':k},'offset':500,'complete':True});db.data[INDEX]=encode(idx)
        with patch('sensors.trail_performance_ingest.decode_zip',return_value=fixture(61)):
            r=update(g,db,db,today);self.assertLessEqual(len(g.downloaded),8);self.assertIn('1',g.downloaded);new=json.loads(db.data[k]['payload'])['activities']['1'];self.assertEqual(new['curve_revision'],2);self.assertEqual(new['date'],old['date']);self.assertEqual(new['curve']['5'],old['curve']['5']);self.assertEqual(len(db.data),SHARDS+1)
    def test_gate_metadata(self):
        self.assertFalse(enabled({}));self.assertFalse(enabled({'BOYLE_TRAIL_PERFORMANCE_ENABLED':'true'}));self.assertTrue(enabled({'BOYLE_TRAIL_PERFORMANCE_ENABLED':'true','BOYLE_TRAIL_PERFORMANCE_RULES_VERIFIED':'true'}));self.assertIsNone(entry({'activityId':1,'activityType':{'typeKey':'cycling'}},'2026-12-31'))
if __name__=='__main__':unittest.main()
