"""Account form regressions using Flask's in-process client and an isolated SQLite file."""

import re
import gzip
import hashlib
import json
import tempfile
import unittest
from uuid import uuid4
from html.parser import HTMLParser
from pathlib import Path
from unittest.mock import patch

from app import app
from zhixu.store import install, connect
from contextlib import closing
from entities.ysqlite import YSqlite1


class _FormInputs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.values = {}

    def handle_starttag(self, tag, attrs):
        if tag == "input":
            field = dict(attrs)
            self.values[field.get("name")] = field.get("value") or ""


class AccountUITest(unittest.TestCase):
    username = "reader37"
    password = "LocalDemo937"

    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        database = str(Path(directory.name) / "accounts.db")
        original_init = YSqlite1.__init__

        def init_temporary(instance, db_path=None):
            original_init(instance, db_path=database)

        for replacement in (
            patch.object(YSqlite1, "__init__", init_temporary),
            patch.dict(app.config, TESTING=True, SECRET_KEY="test-account-ui-only"),
        ):
            replacement.start()
            self.addCleanup(replacement.stop)
        install()
        with closing(connect()) as db, db:
            db.execute("UPDATE registration SET invite='demo-invite'")
        self.client = app.test_client()

    def csrf(self, path):
        response = self.client.get(path)
        self.assertEqual(response.status_code, 200)
        token = re.search(
            r"""name=["']csrf_token["']\s+value=["']([^"']+)["']""",
            response.get_data(as_text=True),
        )
        self.assertIsNotNone(token, f"No CSRF token on {path}")
        return token.group(1)

    def submit(self, path, *, include_token=True, **overrides):
        fields = {"name": self.username, "pwd": self.password}
        if path.partition("?")[0] == "/reg":
            fields.update(confirm_pwd=self.password, y_code="demo-invite")
        if include_token:
            fields["csrf_token"] = self.csrf(path)
        fields.update(overrides)
        return self.client.post(path, data=fields)

    def assert_session_user(self, expected):
        with self.client.session_transaction() as session:
            self.assertEqual(session.get("_user_id"), expected)

    def assert_signed_in(self, response, destination="/"):
        self.assertIn(response.status_code, (302, 303))
        self.assertEqual(response.headers["Location"], destination)
        self.assert_session_user(self.username)

    def assert_failed_form(self, response, *additional_passwords):
        self.assertIn(response.status_code, (200, 400, 401, 403, 409, 422))
        self.assertEqual(response.mimetype, "text/html")
        html = response.get_data(as_text=True)
        inputs = _FormInputs()
        inputs.feed(html)
        self.assertEqual(inputs.values.get("name"), self.username)
        self.assertEqual(inputs.values.get("pwd"), "")
        self.assertEqual(inputs.values.get("confirm_pwd", ""), "")
        for password in (self.password, *additional_passwords):
            self.assertNotIn(password, html)
        self.assert_session_user(None)

    def logout(self):
        token = self.csrf("/notes")
        response = self.client.post("/logout", data={"csrf_token": token})
        self.assertIn(response.status_code, (200, 302, 303))
        self.assert_session_user(None)

    def test_registration_logout_and_login(self):
        self.assert_signed_in(self.submit("/reg"))
        self.logout()
        self.assert_signed_in(self.submit("/login"))

    def test_local_next_after_registration_and_login(self):
        self.assert_signed_in(self.submit("/reg?next=/files2/"), "/files2/")
        self.logout()
        self.assert_signed_in(self.submit("/login?next=/files2/"), "/files2/")

    def test_wrong_password_keeps_name_and_allows_retry(self):
        self.assert_signed_in(self.submit("/reg"))
        self.logout()
        wrong = "WrongLocal483"
        self.assert_failed_form(self.submit("/login", pwd=wrong), wrong)
        self.assert_signed_in(self.submit("/login"))

    def test_duplicate_registration_does_not_replace_password(self):
        self.assert_signed_in(self.submit("/reg"))
        self.logout()
        different = "OtherSecret672"
        response = self.submit("/reg", pwd=different, confirm_pwd=different)
        self.assert_failed_form(response, different)
        self.assert_signed_in(self.submit("/login"))

    def test_mismatched_confirmation_does_not_create_user(self):
        mismatch = "OtherLocal215"
        self.assert_failed_form(self.submit("/reg", confirm_pwd=mismatch), mismatch)
        self.assert_signed_in(self.submit("/reg"))

    def test_missing_token_on_registration_does_not_create_user(self):
        self.csrf("/reg")
        response = self.submit("/reg", include_token=False)
        self.assertLess(response.status_code, 500)
        self.assert_session_user(None)
        self.assert_signed_in(self.submit("/reg"))

    def test_missing_token_on_login_does_not_sign_in(self):
        self.assert_signed_in(self.submit("/reg"))
        self.logout()
        self.csrf("/login")
        response = self.submit("/login", include_token=False)
        self.assertLess(response.status_code, 500)
        self.assert_session_user(None)
        self.assert_signed_in(self.submit("/login"))

    def test_old_client_cannot_erase_synced_shortcuts(self):
        self.assert_signed_in(self.submit("/reg?next=/home"), "/home")
        self.client.get("/home")
        with self.client.session_transaction() as session:
            headers = {"X-Session": session["stamp"]}
        old = self.client.get("/api/home", headers=headers).get_json()
        board = dict(version=1, items=[], pins=[], prefs={"desk": {"groups": ["常用"]}})
        body = dict(base=old["rev"], change=str(uuid4()), data={**old["data"], "mix": board})
        saved = self.client.put("/api/home", headers=headers, json=body)
        self.assertEqual(saved.status_code, 200)
        stale = dict(base=saved.get_json()["rev"], change=str(uuid4()), data=old["data"])
        response = self.client.put("/api/home", headers=headers, json=stale)
        self.assertEqual(response.status_code, 409)
        self.assertEqual(self.client.get("/api/home", headers=headers).get_json()["data"]["mix"], board)

    def test_versioned_assets_are_public_and_account_html_stays_private(self):
        guest = self.client.get("/")
        self.assertIn("no-store", guest.headers["Cache-Control"])
        urls = set(re.findall(r'"/_zx/[^"]+"', guest.get_data(as_text=True)))
        self.assertEqual(len(urls), 5)
        self.assert_signed_in(self.submit("/reg?next=/home"), "/home")
        page = self.client.get("/home", headers={"Accept-Encoding": "gzip"})
        self.assertIn("no-store", page.headers["Cache-Control"])
        self.assertIn("Accept-Encoding", page.vary)
        self.assertEqual(page.headers["Content-Encoding"], "gzip")
        html = gzip.decompress(page.data).decode()
        self.assertEqual(urls, set(re.findall(r'"/_zx/[^"]+"', html)))
        data = json.loads(re.search(r'id="zx-data">(.+?)</script>', html).group(1))
        self.assertFalse(data["account"]["presets"])
        self.assertEqual(data["themes"][:4], [None] * 4)
        self.assertNotIn('id="study"', html)
        self.assertNotIn(b'id="study"', guest.data)
        self.assertNotIn(data["account"]["stamp"].encode(), guest.data)
        for quoted in urls:
            path = quoted.strip('"')
            plain = self.client.get(path, headers={"Accept-Encoding": "gzip;q=0"})
            self.assertEqual(plain.status_code, 200)
            self.assertNotIn("Content-Encoding", plain.headers)
            self.assertIn(hashlib.sha256(plain.data).hexdigest()[:16], path)
            self.assertNotIn(data["account"]["stamp"].encode(), plain.data)
            self.assertNotIn(self.username.encode(), plain.data)
            compressed = self.client.get(path, headers={"Accept-Encoding": "gzip"})
            self.assertEqual(compressed.status_code, 200)
            self.assertIn("immutable", compressed.headers["Cache-Control"])
            self.assertIn("Accept-Encoding", compressed.vary)
            self.assertEqual(gzip.decompress(compressed.data), plain.data)
            self.assertNotEqual(plain.get_etag(), compressed.get_etag())
            self.assertEqual(self.client.get(path, headers={"If-None-Match": plain.headers["ETag"]}).status_code, 304)
        for path in ("/_zx/owner.html", "/_zx/home-0000000000000000.js", "/_zx/land/1-aaaaaaaaaaaaaaaa.webp"):
            self.assertEqual(self.client.get(path).status_code, 404)

    def test_versioned_landscapes_validate_the_image_revision(self):
        path = Path(__file__).parents[1] / "zhixu" / "hou" / "0.webp"
        name = hashlib.sha256(path.read_bytes()).hexdigest()[:16]
        with self.client.get("/_zx/hou/0-" + name + ".webp") as image:
            self.assertEqual(image.status_code, 200)
            self.assertIn("immutable", image.headers["Cache-Control"])
            self.assertEqual(image.data, path.read_bytes())
        self.assertEqual(self.client.get("/_zx/hou/0-aaaaaaaaaaaaaaaa.webp").status_code, 404)

    def test_custom_home_and_private_drive(self):
        self.assertEqual(self.client.get("/api/home").status_code, 401)
        self.assert_signed_in(self.submit("/reg?next=/home"), "/home")
        page = self.client.get("/home")
        self.assertIn(b'"presets": false', page.data)
        self.assertEqual(page.headers["X-Zhixu-Version"], "1.1.0")
        self.assertEqual(self.client.get("/files2/").status_code, 302)
        self.assertEqual(self.client.get("/api/home").status_code, 401)
        with self.client.session_transaction() as session:
            headers = {"X-Session": session["stamp"]}
        self.assertEqual(self.client.get("/api/registration", headers=headers).status_code, 403)
        saved = self.client.get("/api/home", headers=headers).get_json()
        self.assertEqual(saved["data"]["theme"], 4)
        self.assertIsNone(saved["data"]["company"])
        self.assertFalse(saved["data"]["pages"][0]["items"])
        body = dict(base=1, data=saved["data"], change=str(uuid4()))
        body["data"]["theme"] = 2
        self.assertEqual(self.client.put("/api/home", headers=headers, json=body).status_code, 422)
        body["data"]["theme"] = 4
        body["data"]["heroLayouts"] = {"4-phone": {"clock": {"x": .2, "y": .5, "s": 1.2}}}
        self.assertEqual(self.client.put("/api/home", headers=headers, json=body).status_code, 200)
        body["change"] = str(uuid4())
        self.assertEqual(self.client.put("/api/home", headers=headers, json=body).status_code, 409)
        self.assertEqual(self.client.post("/api/logout", headers=headers).status_code, 204)
        self.assertEqual(self.client.get("/api/home", headers=headers).status_code, 401)
        failed = self.submit("/reg", name="second")
        self.assertIn("邀请码无效", failed.get_data(as_text=True))
        self.assert_session_user(None)

    def test_study_options_preserve_original_layout(self):
        from zhixu import check
        from zhixu.store import seed
        home = seed()
        home["heroLayouts"] = {"4-phone": {"clock": {"x": .2, "y": .5, "s": 1.2}}}
        home["study"] = dict(enabled=True, night=False, art="ink", picks=["x", "y"])
        check(home, True)
        self.assertEqual(home["heroLayouts"]["4-phone"]["clock"]["s"], 1.2)
        with self.assertRaises(ValueError):
            check(home, False)
        for invalid in [dict(art="invalid"), dict(glass=1), dict(picks=["x", "x"]),
                        dict(picks=["__proto__"]), dict(picks=list("abcdefghi"))]:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                check({**home, "study": invalid}, True)

    def test_presets_require_designated_id_and_install_preserves_data(self):
        self.assert_signed_in(self.submit("/reg"))
        with closing(connect()) as db, db:
            db.execute("UPDATE users SET user_type=1")
            uid = db.execute("SELECT id FROM users").fetchone()[0]
        self.assertIn(b'"presets": false', self.client.get("/").data)
        with self.assertRaises(ValueError):
            install((uid + 1, self.username))
        install((uid, self.username))
        page = self.client.get("/")
        self.assertIn(b'"presets": true', page.data)
        self.assertIn(b'"theme": 4', page.data)
        self.assertIn(b'id="study"', page.data)
        self.assertIn("no-store", page.headers["Cache-Control"])
        self.assertEqual(self.client.get("/zhixu/owner.html").status_code, 404)


if __name__ == "__main__":
    unittest.main()
