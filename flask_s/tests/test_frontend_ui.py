import os
import unittest
from unittest.mock import patch

from app import app


class FrontendRedesignTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.save_patch = patch("app01.apis.geng.data_saves.save_data")
        self.save_patch.start()
        self.addCleanup(self.save_patch.stop)

    def test_homepage_renders_hero_notes_and_no_empty_card(self):
        response = self.client.get("/")
        html = response.data.decode("utf-8")

        self.assertEqual(response.status_code, 200)
        self.assertIn("hero-banner", html)
        self.assertIn("./bj1.html", html)
        self.assertIn("./4.快速排序.html", html)
        self.assertIn("./md", html)
        self.assertIn('id="mobileNavToggle"', html)
        self.assertNotIn("no_ica", html)
        self.assertNotIn('class="content-card ', html)

    def test_login_and_register_pages_render_cleanly_with_beian(self):
        old_beian = os.y.data2.get("BEIAN")
        os.y.data2["BEIAN"] = "蜀ICP备20023455号-1"
        try:
            for path in ("/login", "/reg"):
                response = self.client.get(path)
                html = response.data.decode("utf-8")
                self.assertEqual(response.status_code, 200)
                self.assertIn("蜀ICP备20023455号-1", html)
                self.assertNotIn("no_ica", html)
                self.assertIn("/static/js/app.js", html)
        finally:
            if old_beian is None:
                os.y.data2.pop("BEIAN", None)
            else:
                os.y.data2["BEIAN"] = old_beian

    def test_webp_static_asset_has_image_webp_mime_type(self):
        response = self.client.get("/static/images/1 (15).webp")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.mimetype, "image/webp")
        response.close()


if __name__ == "__main__":
    unittest.main()
