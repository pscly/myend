"""Exercise the authenticated transfer routes against temporary SQLite and a COS fake."""
import io
import json
import zipfile
from urllib.parse import quote

from app import app
if __package__:
    from .test_notebook import NotebookFixture
else:
    from test_notebook import NotebookFixture

IMPORT = "/api/notes/import"
EXPORT = "/api/notes/export"
INDEX = "/api/notes"


class TransferTest(NotebookFixture):
    def test_permissions_and_invalid_payloads(self):
        for path in (IMPORT, EXPORT):
            self.assertEqual(app.test_client().post(path).status_code, 401)
            self.assertEqual(self.a.post(path, headers={"X-Session": "wrong"}).status_code, 401)
            self.assertEqual(self.a.post(path, headers={"Sec-Fetch-Site": "cross-site"}).status_code, 403)
        self.assertEqual(self.a.post(IMPORT, data=b"no zip").status_code, 400)
        for payload in ({}, {"mode": "html"}, {"mode": "memos", "ids": [42]}):
            self.assertEqual(self.a.post(EXPORT, json=payload).status_code, 400)
        self.a.put(INDEX + "/one", json=dict(rev=0, body="第一条"))
        request = dict(mode="memos", ids=["one"])
        self.assertEqual(self.b.post(EXPORT, json=request).status_code, 409)
        self.a.patch(INDEX + "/one", json=dict(rev=1, deleted=True))
        self.assertEqual(self.a.post(EXPORT, json=request).status_code, 409)

    def test_memos_transfer_and_duplicate_prevention(self):
        key = self.upload(b"attachment text").json["id"]
        body = "# 清晨\n\n[@路线](#note-hike) [附件](/home/notes/files/" + key + ")"
        self.a.put(INDEX + "/memo", json=dict(rev=0, body=body, attachments=[key], star=True))
        self.a.put(INDEX + "/hike", json=dict(rev=0, body="路线"))
        self.a.put(INDEX + "/unselected", json=dict(rev=0, body="不应导出"))
        response = self.a.post(EXPORT, json=dict(mode="memos", ids=["memo", "hike"]))
        self.assertEqual(response.status_code, 200)
        self.assertIn("no-store", response.headers["Cache-Control"])
        self.assertEqual(response.mimetype, "application/zip")
        with zipfile.ZipFile(io.BytesIO(response.data)) as z:
            self.assertEqual(json.loads(z.read("manifest.json"))["counts"], dict(memos=2, attachments=1))
            record = json.loads(z.read("memos/memo.json"))
            self.assertEqual(record["relations"], [dict(type="REFERENCE", memo="hike")])
            self.assertEqual(z.read(record["attachments"][0]["path"]), b"attachment text")
            self.assertNotIn("memos/unselected.md", z.namelist())
        args = dict(headers={"X-Filename": "demo.zip"}, data=response.data)
        preview = self.b.post(IMPORT, **args).json
        self.assertEqual(preview["total"], 2)
        self.assertTrue(preview["preview"])
        self.assertEqual(self.b.get(INDEX).json["used"], 0)
        self.assertEqual(len(self.objects), 1)
        confirm = IMPORT + "?confirm=1"
        result = self.b.post(confirm, **args).json
        self.assertEqual(result["created"], 2)
        self.assertEqual(result["uploaded"], 1)
        self.assertEqual(len(self.objects), 2)
        notes = {n["id"]: n for n in self.b.get(INDEX).json["notes"]}
        self.assertEqual(notes["memo"]["body"], body)
        self.assertTrue(notes["memo"]["star"])
        self.assertEqual(self.b.get("/home/notes/files/" + key).data, b"attachment text")
        self.b.patch(INDEX + "/memo", json=dict(rev=1, body="编辑后"))
        second = self.b.post(confirm, **args).json
        self.assertEqual(second["created"], 0)
        self.assertEqual(second["skipped"], 2)
        notes = {n["id"]: n for n in self.b.get(INDEX).json["notes"]}
        self.assertEqual(notes["memo"]["body"], "编辑后")
        self.assertEqual(len(self.objects), 2)

    def test_vault_to_markdown_and_quota(self):
        raw = io.BytesIO()
        with zipfile.ZipFile(raw, "w") as z:
            z.writestr("生活/照片.md", "![[demo.png]]\n")
            z.writestr("assets/demo.png", b"fixture")
        self.a.post("/api/modules/admin/quotas", json=dict(uid=2, mb=0))
        args = dict(headers={"X-Filename": "demo.zip"}, data=raw.getvalue())
        self.assertEqual(self.b.post(IMPORT, **args).status_code, 413)
        self.assertEqual(self.b.post(IMPORT + "?confirm=1", **args).status_code, 413)
        self.assertFalse(self.objects)
        self.assertEqual(self.a.post(IMPORT + "?confirm=1", **args).json["created"], 1)
        note = self.a.get(INDEX).json["notes"][0]
        for mode in ("obsidian", "markdown"):
            response = self.a.post(EXPORT, json=dict(mode=mode, ids=[note["id"]]))
            with zipfile.ZipFile(io.BytesIO(response.data)) as z:
                self.assertEqual(z.read("assets/demo.png"), b"fixture")
                self.assertIn(b"assets/demo.png", z.read("生活/照片.md"))
        result = self.a.post(IMPORT + "?confirm=1", headers={"X-Filename": quote("文稿.md")},
                             data="单篇".encode())
        self.assertEqual(result.json["created"], 1)
