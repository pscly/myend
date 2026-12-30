"""Notebook regression cases use only a temporary database and an in-memory COS fake."""
from contextlib import closing
import io
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch
from urllib.parse import quote

from PIL import Image
from app import app
from entities.ysqlite import YSqlite1
from zhixu import module_store, notebook, store


class NotebookFixture(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.objects = {}
        original = YSqlite1.__init__
        for mock in (patch.object(YSqlite1, "__init__", lambda obj: original(obj, temp.name + "/test.db")),
                     patch.dict(app.config, TESTING=True, SECRET_KEY="local-only",
                                NOTE_COS_PROVIDER=lambda: (self, "fake"))):
            mock.start()
            self.addCleanup(mock.stop)
        store.install()
        module_store.install()
        with closing(store.connect()) as c, c:
            c.executemany("INSERT INTO users VALUES(?,?,NULL,?,0)", [(1, "Alpha", 1), (2, "Beta", 0)])
        self.a, self.b = app.test_client(), app.test_client()
        for client, name in [(self.a, "Alpha"), (self.b, "Beta")]:
            with client.session_transaction() as session:
                session.update(_user_id=name, stamp="local")
            client.environ_base["HTTP_X_SESSION"] = "local"

    def put_object(self, Key, Body, **kwargs):
        self.objects[Key] = Body

    def get_object(self, Key, **kwargs):
        return {"Body": SimpleNamespace(get_raw_stream=lambda: io.BytesIO(self.objects[Key]))}

    def delete_object(self, Key, **kwargs):
        self.objects.pop(Key, None)

    def upload(self, data, name="文件.txt", mime="text/plain", query=""):
        return self.a.post("/api/notes/files" + query, data=data,
                           headers={"X-Filename": quote(name)}, content_type=mime)


class NotebookTest(NotebookFixture):
    def test_permissions_conflicts_and_recovery(self):
        path = "/api/notes/first"
        self.assertEqual(app.test_client().get("/api/notes").status_code, 401)
        self.assertEqual(self.a.get("/api/notes", headers={"X-Session":"bad"}).status_code, 401)
        self.assertEqual(self.a.get("/api/notes", headers={"Sec-Fetch-Site":"cross-site"}).status_code, 403)
        self.assertEqual(self.a.put(path, json=dict(rev=0, body="  ")).status_code, 400)
        self.assertEqual(self.a.put(path, json=dict(rev=0, body="笔记", title="../")).status_code, 400)
        first = self.a.put(path, json=dict(rev=0, body="# 晴天  \n\n", folder="工作/周报")).json
        self.assertEqual(first["rev"], 1)
        self.assertEqual(self.a.get("/api/notes").json["folders"], ["工作", "工作/周报"])
        self.assertEqual(self.b.get("/api/notes").json["notes"], [])
        self.assertEqual(self.b.patch(path, json=dict(rev=1, deleted=True)).status_code, 404)
        self.assertEqual(self.a.put(path, json=dict(rev=0, body="旧草稿")).status_code, 409)
        self.assertEqual(self.a.delete(path, json=dict(rev=1)).status_code, 409)
        self.b.put(path, json=dict(rev=0, body="# 其他账号"))
        restored = self.a.patch(path, json=dict(rev=1, deleted=True)).json
        self.assertGreater(restored["deleted"], 0)
        second = self.a.patch(path, json=dict(rev=2, deleted=False, star=True)).json
        self.assertEqual(second["deleted"], 0)
        self.assertTrue(second["star"])
        self.assertEqual(second["body"], "# 晴天  \n\n")
        self.assertEqual(second["created"], first["created"])
        self.a.patch(path, json=dict(rev=3, deleted=True))
        self.assertEqual(self.a.delete(path, json=dict(rev=4)).status_code, 204)
        self.assertEqual(self.b.get("/api/notes").json["notes"][0]["body"], "# 其他账号")

    def test_folder_operations_are_scoped_and_atomic(self):
        base = "/api/notes/folders"
        self.assertEqual(self.a.post(base, json={"path":"a/../b"}).status_code, 400)
        self.a.put("/api/notes/one", json=dict(rev=0, body="1", folder="a/b"))
        self.a.put("/api/notes/two", json=dict(rev=0, body="2", folder="a/b/b"))
        self.assertEqual(self.a.post(base, json={"path":"a", "to":"a/c"}).status_code, 409)
        self.assertEqual(self.a.post(base, json={"path":"a", "to":"工作"}).status_code, 204)
        self.assertEqual(self.a.post(base, json={"path":"工作/b", "to":""}).status_code, 204)
        view = self.a.get("/api/notes").json
        self.assertEqual(view["folders"], ["工作", "工作/b"])
        self.assertEqual({n["id"]:n["folder"] for n in view["notes"]}, {"one":"工作", "two":"工作/b"})
        self.assertEqual(self.b.get("/api/notes").json["folders"], [])
        self.assertEqual(self.a.patch("/api/notes/one", json=dict(rev=1, body="test")).status_code, 409)

    def test_encrypted_private_attachments_and_cleanup(self):
        data = b"<script>demo</script>"
        result = self.upload(data, "示例.html", "text/html")
        self.assertEqual(result.status_code, 201)
        key = result.json["id"]
        self.assertEqual(self.upload(data, "示例.html", "text/html").json["id"], key)
        self.assertEqual(len(self.objects), 1)
        self.assertNotIn(data, next(iter(self.objects.values())))
        url = "/home/notes/files/" + key
        self.assertEqual(app.test_client().get(url).status_code, 401)
        self.assertEqual(self.b.get(url).status_code, 404)
        self.assertEqual(self.a.get(url, headers={"Sec-Fetch-Site":"cross-site"}).status_code, 404)
        downloaded = self.a.get(url)
        self.assertEqual(downloaded.data, data)
        self.assertEqual(downloaded.mimetype, "application/octet-stream")
        self.assertIn("attachment", downloaded.headers["Content-Disposition"])
        self.assertIn("no-store", downloaded.headers["Cache-Control"])
        self.assertEqual(self.a.get("/api/notes").json["files"], [result.json])
        payload = dict(rev=0, body="attached", attachments=[key])
        self.assertEqual(self.b.put("/api/notes/one", json=payload).status_code, 422)
        self.a.put("/api/notes/one", json=payload)
        self.a.patch("/api/notes/one", json=dict(rev=1, deleted=True))
        self.assertEqual(self.a.delete("/api/notes/files/"+key).status_code, 409)
        self.a.delete("/api/notes/one", json=dict(rev=2))
        self.assertEqual(self.a.delete("/api/notes/files/"+key).status_code, 204)
        self.assertFalse(self.objects)
        self.assertEqual(self.a.get("/api/notes").json["used"], 0)

    def test_shared_attachment_billed_once_and_checked_on_read(self):
        data = b"x" * 10000
        f1, f2 = self.upload(data, "a.txt").json, self.upload(data, "b.txt").json
        self.assertNotEqual(f1["id"], f2["id"])
        self.assertEqual(len(self.objects), 1)
        self.assertEqual(self.a.get("/api/notes").json["used"], len(data) + 2 * (96 + 5))
        self.a.delete("/api/notes/files/"+f1["id"])
        self.assertEqual(self.a.get("/home/notes/files/"+f2["id"]).data, data)
        key = next(iter(self.objects))
        self.objects[key] = self.objects[key][:-1]
        self.assertEqual(self.a.get("/home/notes/files/"+f2["id"]).status_code, 502)
        self.a.delete("/api/notes/files/"+f2["id"])
        self.assertFalse(self.objects)

    def test_install_is_additive_and_repeatable(self):
        self.a.post("/api/modules/admin/quotas", json=dict(uid=1, mb=12))
        self.a.post("/api/modules", json=dict(title="插件", provider="html", html="<p>插件</p>"))
        self.a.put("/api/notes/first", json=dict(rev=0, body="便签"))
        file = self.upload(b"private").json
        before = self.a.get("/api/notes").json
        module_store.install()
        self.assertEqual(self.a.get("/api/notes").json, before)
        self.assertEqual(self.a.get("/api/modules").json["items"][0]["title"], "插件")
        self.assertEqual(self.a.get("/home/notes/files/"+file["id"]).data, b"private")

    def test_media_type_and_original(self):
        img = io.BytesIO()
        Image.new("RGB", (600, 400), "#58bc9a").save(img, "PNG")
        data = img.getvalue()
        result = self.upload(data, "配图.png", "image/png")
        self.assertEqual(result.json["mime"], "image/webp")
        self.assertLess(result.json["size"], len(data))
        self.assertEqual(self.a.get("/home/notes/files/"+result.json["id"]).mimetype, "image/webp")
        original = self.upload(data, "配图.png", "image/png", "?original=1")
        self.assertEqual(self.a.get("/home/notes/files/"+original.json["id"]).data, data)
        fake = self.upload(b"plain", "txt.png", "image/png")
        self.assertEqual(fake.json["mime"], "application/octet-stream")

    def test_storage_failure_and_orphan_retry(self):
        with patch.object(self, "put_object", side_effect=OSError):
            self.assertEqual(self.upload(b"fail").status_code, 502)
        self.assertFalse(self.a.get("/api/notes").json["files"])
        key = self.upload(b"test").json["id"]
        with patch.object(self, "delete_object", side_effect=OSError):
            self.assertEqual(self.a.delete("/api/notes/files/"+key).status_code, 204)
        self.assertEqual(len(self.objects), 1)
        self.assertEqual(self.a.get("/home/notes/files/"+key).status_code, 404)
        self.upload(b"second")
        self.assertEqual(len(self.objects), 1)

    def test_shared_quota_preflight_and_recheck(self):
        self.assertEqual(self.a.get("/api/notes").json["mb"], 50)
        self.a.post("/api/modules/admin/quotas", json=dict(uid=1, mb=1))
        data = b"x" * (module_store.MB - 3000)
        self.upload(data)
        self.assertEqual(self.a.get("/api/notes").json["used"], self.a.get("/api/modules").json["used"])
        self.assertEqual(self.a.post("/api/modules", json=dict(title="X", provider="html", html="x"*4096)).status_code, 413)
        self.assertEqual(self.a.put("/api/notes/full", json=dict(rev=0, body="x"*3000)).status_code, 413)
        with patch.object(self, "put_object", side_effect=AssertionError):
            self.assertEqual(self.upload(b"y"*3000).status_code, 413)
        put = self.put_object
        def concurrent_change(**kwargs):
            put(**kwargs)
            with module_store.db(True) as c:
                c.execute("UPDATE limits SET mb=0 WHERE owner=1")
        with patch.object(self, "put_object", side_effect=concurrent_change):
            self.assertEqual(self.upload(b"changed").status_code, 413)
        self.assertEqual(len(self.objects), 1)
        self.assertEqual(len(self.a.get("/api/notes").json["files"]), 1)

    def test_import_preview_repeat_and_rollback(self):
        notes = [dict(id="n1", body="one", created=10, updated=20, attachments=["asset1", "asset2"])]
        files = [dict(id="asset1", name="one", data=b"abc"), dict(id="asset2", name="two", data=b"xyz")]
        with app.app_context():
            preview = notebook.import_notes(1, notes, files, preview=True)
            self.assertEqual(preview["created"], 1)
            self.assertFalse(self.objects)
            self.assertEqual(notebook.snapshot(1)["used"], 0)
            put = self.put_object
            def failure(**kwargs):
                if self.objects:
                    raise RuntimeError
                put(**kwargs)
            with patch.object(self, "put_object", side_effect=failure):
                with self.assertRaises(module_store.Problem):
                    notebook.import_notes(1, notes, files)
            self.assertFalse(self.objects)
            self.assertEqual(notebook.snapshot(1)["used"], 0)
            actual = notebook.import_notes(1, notes, files)
            self.assertEqual(preview, actual)
            self.assertEqual(notebook.read_file(1, "asset2")["data"], b"xyz")
            self.assertEqual(notebook.snapshot(1)["notes"][0]["created"], 10)
            repeat = notebook.import_notes(1, notes, files)
            self.assertEqual(repeat["created"], 0)
            self.assertEqual(repeat["skipped"], 1)
            self.assertEqual(repeat["used"], actual["used"])
