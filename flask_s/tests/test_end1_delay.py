import unittest
from unittest.mock import patch

from app import app


class End1DelayTest(unittest.TestCase):
    def setUp(self):
        config = patch.dict(app.config, TESTING=True, END1_DELAY_ENABLED=True)
        config.start()
        self.addCleanup(config.stop)
        self.client = app.test_client()

    @patch("app01.apis.end1.view_end1.sleep")
    def test_waits_for_requested_seconds(self, sleep):
        for seconds in (0, 2, 5):
            with self.subTest(seconds=seconds):
                sleep.reset_mock()
                response = self.client.get("/end1/delay", query_string={"seconds": seconds})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.get_json(), {"seconds": seconds})
                self.assertTrue(response.cache_control.no_store)
                sleep.assert_called_once_with(seconds)

    @patch("app01.apis.end1.view_end1.sleep")
    def test_invalid_seconds_do_not_wait(self, sleep):
        for query in ("", "seconds=", "seconds=-1", "seconds=6", "seconds=0.5", "seconds=abc"):
            with self.subTest(query=query):
                response = self.client.get("/end1/delay?" + query)
                self.assertEqual(response.status_code, 400)
                self.assertIn("error", response.get_json())
        sleep.assert_not_called()

    @patch("app01.apis.end1.view_end1.sleep")
    def test_disabled_does_not_wait(self, sleep):
        app.config["END1_DELAY_ENABLED"] = False
        response = self.client.get("/end1/delay?seconds=1")
        self.assertEqual(response.status_code, 404)
        sleep.assert_not_called()
