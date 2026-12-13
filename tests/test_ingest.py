import json
import unittest
from unittest.mock import Mock
from sensors.ingest import run


class IngestTest(unittest.TestCase):
    def test_roundtrip(self):
        for mismatch in (True, False):
            with self.subTest(mismatch=mismatch):
                ref = Mock()
                old = json.dumps({"dias": {"2026-01-01": {}}})
                snapshot = ref.get.return_value
                snapshot.get.return_value = old
                def write(data, option):
                    if not mismatch:
                        snapshot.get.return_value = data["payload"]
                ref.update.side_effect = write
                source = Mock()
                source.main.side_effect = lambda path: path.write_text(
                    json.dumps({"dias": {"2026-01-01": {"_sync": "new"}}}))
                if mismatch:
                    with self.assertRaisesRegex(ValueError, "Verificación"):
                        run(ref, source)
                else:
                    run(ref, source)
                self.assertEqual(ref.get.call_count, 2)
                ref._client.write_option.assert_called_once_with(last_update_time=snapshot.update_time)
