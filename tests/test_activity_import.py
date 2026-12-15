from datetime import datetime, timezone, timedelta
from unittest import TestCase
from unittest.mock import Mock
from sensors import fitbit_sync, garmin_sync_v8


class ActivityImport(TestCase):
    def test_garmin(self):
        client = Mock()
        client.get_stats.return_value = {}
        client.get_sleep_data.return_value = {}
        client.get_body_battery.return_value = []
        client.get_activities_by_date.return_value = [
            dict(activityId=42, startTimeGMT='2026-05-01T23:55:00', duration=600,
                 elapsedDuration=720, distance=1500)]
        a = garmin_sync_v8.fetch_dia(client, '2026-05-01')['actividades'][0]
        self.assertEqual((a['id'], a['fin'], a['distancia_km']), ('42', '2026-05-02T00:07:00+00:00', 1.5))

    def test_fitbit(self):
        session = Mock()
        end = datetime.now(timezone.utc)
        interval = dict(startTime=(end-timedelta(minutes=40)).isoformat(), endTime=end.isoformat())
        exercise = dict(interval=interval, metricsSummary=dict(distanceMillimeters='1250000'))
        session.get.return_value.json.return_value = dict(dataPoints=[dict(name='points/7', exercise=exercise)])
        days = {}
        fitbit_sync.procesar_ejercicios(session, days)
        a = next(iter(days.values()))['actividadesFitbit'][0]
        self.assertEqual((a['id'], a['duracion_min'], a['distancia_km']), ('7', 40, 1.25))
