import os
import unittest
import tempfile
from unittest.mock import patch

from app import app
from entities.ysqlite import YSqlite1
from zhixu.store import install
from app01.notes_data import get_all_notes


class FrontendRedesignTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.save_patch = patch("app01.apis.geng.data_saves.save_data")
        self.save_patch.start()
        self.addCleanup(self.save_patch.stop)

    def test_homepage_renders_hero_notes_and_no_empty_card(self):
        response = self.client.get("/explore")
        html = response.data.decode("utf-8")

        self.assertEqual(response.status_code, 200)
        self.assertIn("hero-banner", html)
        self.assertIn("/notes/big-o", html)
        self.assertIn("/notes/quicksort", html)
        self.assertIn("./md", html)
        self.assertIn('id="mobileNavToggle"', html)
        self.assertIn('data-note-filter="algorithm"', html)
        self.assertNotIn("no_ica", html)
        self.assertNotIn('class="content-card ', html)

    def test_notes_catalog_and_all_note_detail_pages_render(self):
        catalog = self.client.get("/notes")
        self.assertEqual(catalog.status_code, 200)
        catalog_html = catalog.data.decode("utf-8")
        self.assertIn("技术笔记专栏", catalog_html)

        notes = get_all_notes()
        self.assertGreaterEqual(len(notes), 8)
        for note in notes:
            self.assertIn(f'/notes/{note["slug"]}', catalog_html)
            resp = self.client.get(f'/notes/{note["slug"]}')
            self.assertEqual(resp.status_code, 200)
            body = resp.data.decode("utf-8")
            self.assertIn(note["title"], body)
            self.assertIn('id="articleToc"', body)
            self.assertIn('id="readingProgressBar"', body)

    def test_search_and_filters_share_one_index(self):
        for path in ("/explore", "/notes"):
            with self.subTest(path=path):
                html = self.client.get(path).get_data(as_text=True)
                self.assertEqual(html.count('id="noteSearchInput"'), 1)
                self.assertIn('id="resetFilters"', html)
                self.assertIn('aria-pressed="true"', html)
                self.assertEqual(html.count('data-note-card'), len(get_all_notes()))
                for note in get_all_notes():
                    self.assertIn(f'href="/notes/{note["slug"]}"', html)

    def test_mobile_chapter_menu_precedes_article_and_links_to_headings(self):
        for note in get_all_notes():
            with self.subTest(slug=note["slug"]):
                html = self.client.get(f'/notes/{note["slug"]}').get_data(as_text=True)
                before, _, article = html.partition('id="articleProse"')
                if note["toc"]:
                    self.assertIn('id="mobileToc"', before)
                for chapter in note["toc"]:
                    self.assertIn(f'href="#{chapter["id"]}"', before)
                    self.assertIn(f'id="{chapter["id"]}"', article)

    def test_legacy_note_urls_render_upgraded_reader(self):
        for path, expected in (
            ("/bj1.html", "大O表示法"),
            ("/4.快速排序.html", "快速排序"),
        ):
            resp = self.client.get(path)
            self.assertEqual(resp.status_code, 200)
            html = resp.data.decode("utf-8")
            self.assertIn(expected, html)
            self.assertIn("reader-layout", html)

    def test_unknown_note_returns_404_page(self):
        resp = self.client.get("/notes/non-existent-slug")
        self.assertEqual(resp.status_code, 404)
        self.assertIn("未找到对应的学习笔记", resp.data.decode("utf-8"))

    def test_login_and_register_pages_render_cleanly_with_beian(self):
        # Exercise a clean database without reading local account or invite data.
        directory = self.enterContext(tempfile.TemporaryDirectory())
        database = os.path.join(directory, "accounts.db")
        self.enterContext(patch("zhixu.store.YSqlite1", return_value=YSqlite1(database)))
        install()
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
