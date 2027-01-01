import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as backend


class WordlistStatusTests(unittest.TestCase):
    def setUp(self):
        self.temp_dir = tempfile.TemporaryDirectory()
        self.wordlist_path = Path(self.temp_dir.name) / "common.txt"
        self.client = backend.app.test_client()
        backend._wordlist_cache.clear()

    def tearDown(self):
        backend._wordlist_cache.clear()
        self.temp_dir.cleanup()

    def test_missing_wordlist_status_has_warning(self):
        with patch.object(backend, "WORDLIST_PATH", self.wordlist_path):
            response = self.client.get("/wordlist/status")

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json["available"])
        self.assertIn("backend/wordlists/common.txt", response.json["warning"])

    def test_empty_wordlist_is_unavailable(self):
        self.wordlist_path.write_text("", encoding="ascii")

        with patch.object(backend, "WORDLIST_PATH", self.wordlist_path):
            response = self.client.get("/wordlist/status")

        self.assertFalse(response.json["available"])
        self.assertIsNotNone(response.json["warning"])

    def test_nonempty_wordlist_is_available(self):
        self.wordlist_path.write_text("alpha\nbeta\n", encoding="ascii")

        with patch.object(backend, "WORDLIST_PATH", self.wordlist_path):
            response = self.client.get("/wordlist/status")

        self.assertTrue(response.json["available"])
        self.assertIsNone(response.json["warning"])

    def test_dictionary_simulation_reports_missing_wordlist(self):
        with patch.object(backend, "WORDLIST_PATH", self.wordlist_path):
            backend._wordlist_cache.clear()
            response = self.client.post(
                "/crack",
                json={"password": "sample-password", "mode": "dictionary"},
            )

        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.json["wordlist_available"])
        result = response.json["results"][0]
        self.assertFalse(result["available"])
        self.assertEqual(result["attempts"], 0)
        self.assertIn("wordlist", result["stopped"].lower())

    def test_memorable_generation_fallback_has_warning(self):
        with patch.object(backend, "WORDLIST_PATH", self.wordlist_path):
            backend._wordlist_cache.clear()
            response = self.client.post("/generate", json={"memorable": True})

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json["password"])
        self.assertIn("wordlist", response.json["warning"].lower())


if __name__ == "__main__":
    unittest.main()
