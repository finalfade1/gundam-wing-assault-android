"""Only synthetic parser fixtures. These DO NOT constitute Director 7 evidence."""
import importlib.util
import json
from pathlib import Path
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "cp203_native" / "director_trace.py"
spec = importlib.util.spec_from_file_location("native_d7_m1", SCRIPT)
d7 = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d7)

class NativeCaptureEvidenceTests(unittest.TestCase):
    def test_native_traceScript_handler(self):
        rows = d7.parse_native("test\n== Frame: 130 Script: 16 Handler: exitFrame\n"
                               "== Frame: 149 Script: 19 Handler: BattleOver\n")
        self.assertEqual([(x["frame"], x["event"]) for x in rows],
                         [(130, "exitFrame"), (149, "BattleOver")])
        self.assertTrue(all(x["capture"] == "DIRECTOR_TRACE_SCRIPT_LINE" for x in rows))

    def test_existing_probe_marker(self):
        rows = d7.parse_native("CP202|spriteExitFrame|frame=2|ticks=73|sprite=5")
        self.assertEqual(rows[0]["frame"], 2)
        self.assertEqual(rows[0]["event"], "spriteExitFrame")
        self.assertEqual(d7.parse_native("Nothing traceable here"), [])

    def test_compare_first_difference(self):
        n = [{"frame": 130, "event": "exitFrame"}, {"frame": 149, "event": "BattleOver"}]
        a = [{"frame": 130, "event": "exitFrame"}, {"frame": 149, "event": "exitFrame"}]
        result = d7.compare(n, a)
        self.assertEqual(result["status"], "FIRST_DIVERGENCE")
        self.assertEqual(result["index"], 1)
        self.assertFalse(result["verified"])

    def test_matching_trace_never_certifies_full_director(self):
        n = [{"frame": 114, "event": "mouseDown"}]
        result = d7.compare(n, n)
        self.assertEqual(result["status"], "EVENT_FRAME_SEQUENCE_MATCH_ONLY")
        self.assertFalse(result["verified"])
        self.assertFalse(result["director7ParityCertified"])

    def test_empty_is_fail_closed(self):
        self.assertEqual(d7.compare([], [])["status"], "INSUFFICIENT_OBSERVATIONS")
        self.assertFalse(d7.compare([], [])["verified"])

    def test_android_requires_correct_witness_and_no_log_gaps(self):
        import tempfile
        payload = {
            "checkpoint": 202,
            "callbackWitness": {
                "eventOrigin": "RECOVERED_SCRIPT_PORT_RUNTIME_NOT_NATIVE_DIRECTOR",
                "warnings": [{"type": "LOG_GAP"}],
                "observedSourceCallbacks": [{"seq": 1, "kind": "AUTHORED_HANDLER_CALL", "name": "exitFrame", "frame": 130}],
            },
        }
        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "android.json"
            f.write_text(json.dumps(payload))
            with self.assertRaisesRegex(ValueError, "warnings"):
                d7.read_android(f)
            payload["callbackWitness"]["warnings"] = []
            f.write_text(json.dumps(payload))
            self.assertEqual(d7.read_android(f)[0]["event"], "exitFrame")
            payload["callbackWitness"]["observedSourceCallbacks"] *= 2
            f.write_text(json.dumps(payload))
            with self.assertRaisesRegex(ValueError, "Nonmonotonic"):
                d7.read_android(f)

    def test_source_hashes_are_real_not_hardcoded_fixture(self):
        root = Path(__file__).resolve().parents[1]
        ref = root / "reference" / "Auway_FG-Y-Gundam-Wing-Assault_original.dir"
        self.assertEqual(d7.sha256_file(ref), d7.ORIGINAL_DIR_SHA256)
        d7.assert_originals(ref)

    def test_window_does_not_allow_unbounded_scene_guesses(self):
        self.assertEqual(d7.parse_window("114:149"), (114, 149))
        with self.assertRaises(ValueError):
            d7.parse_window("0:149")
        with self.assertRaises(ValueError):
            d7.parse_window("114:400")

if __name__ == "__main__":
    unittest.main()
