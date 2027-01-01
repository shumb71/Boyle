import unittest
from datetime import date
from sensors.trail_physiology import collect
class Garmin:
    def get_max_metrics_range(self,*a,**k):
        return [{'generic':{'calendarDate':'2026-12-20','vo2MaxPreciseValue':43.8,'userProfilePK':'private'},'cycling':{'calendarDate':'2026-12-20','vo2MaxValue':99}}, {'cycling':{'calendarDate':'2026-12-21','vo2MaxValue':98}}]
    def get_max_metrics_latest(self,*a,**k):return {'generic':{'calendarDate':'2026-12-31','vo2MaxValue':44}}
    def get_lactate_threshold(self,**k):return {'heart_rate':[{'calendarDate':'2026-12-28','value':160,'sport':'RUNNING'}],'power':[{'calendarDate':'2026-12-28','value':300,'sport':'RUNNING'}],'speed':[{'calendarDate':'2026-12-28','value':3.5},{'calendarDate':'2026-12-30','value':4,'unit':'m/s'}]}
class Test(unittest.TestCase):
    def test_whitelist_units_dates_and_retain(self):
        rows,state=collect(Garmin(),date(2026,12,31),[])
        self.assertEqual(state,'available')
        self.assertEqual(len(rows),5)
        self.assertEqual({x['key'] for x in rows},{'vo2','garmin_lt_hr','garmin_lt_power','garmin_lt_pace'})
        self.assertNotIn('private',str(rows));self.assertNotIn('cycling',str(rows))
        self.assertEqual(next(x['value'] for x in rows if x['key']=='garmin_lt_pace'),250)
        rows2,state=collect(object(),date(2027,1,1),rows)
        self.assertEqual(rows2,rows);self.assertEqual(state,'retained')
    def test_no_invented_values(self):
        self.assertEqual(collect(object(),date(2026,12,31),[]),([], 'unverified'))
if __name__=='__main__':unittest.main()
