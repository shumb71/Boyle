import unittest
from sensors import fitbit_sync as f

class Sleep(unittest.TestCase):
    def test_timezone(self):
        self.assertEqual(f.fecha_civil_desde_utc("2025-06-01T22:30:00Z",None),"2025-06-02")
        self.assertEqual(f.fecha_civil_desde_utc("2025-06-01T22:30:00Z","-18000s"),"2025-06-01")
    def test_spans(self):
        def piece(a,b):
            start="2025-03-30T"+a+":00Z"
            end="2025-03-30T"+b+":00Z"
            return {"sleep":{"interval":{"endTime":end},"stages":[{"type":"LIGHT","startTime":start,"endTime":end}]}}
        days={}
        f.combine_sleep([piece("06:00","10:00"),piece("09:00","11:00"),piece("15:00","15:30")],days,"2025-03-29","2025-04-01")
        self.assertEqual(days["2025-03-30"]["sueno_total_min"],330)
        f.combine_sleep([],days,"2025-03-29","2025-04-01")
        self.assertEqual(days["2025-03-30"]["sueno_total_min"],330)
    def test_zones(self):
        self.assertIsNone(f.zone_minutes({}))
        self.assertEqual(f.zone_minutes({"timeInHeartRateZones":[{"heartRateZone":"PEAK","duration":"90s"},{"heartRateZone":"MODERATE","duration":"0s"}]}),{"zona_pico_min":1.5,"zona_moderada_min":0})
        self.assertIsNone(f.zone_minutes({"timeInHeartRateZones":[{"heartRateZone":"PEAK","duration":"-9s"}]}))
