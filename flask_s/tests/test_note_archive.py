"""Transfer fixtures use no live users, instance or object store."""
import io
import json
import stat
import unittest
import zipfile
from unittest.mock import patch

from zhixu import note_archive as archive


def unpack(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        return {name: z.read(name) for name in z.namelist()}


def zipped(entries):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for name, content in entries.items():
            z.writestr(name, content)
    return buf.getvalue()


class ArchiveTests(unittest.TestCase):
    def setUp(self):
        self.a = dict(id="m-1", title="清单", folder="生活/行程", body="## 清单\n\n"
                      "[地图](#note-M2)\n![](/home/notes/files/p1)\n#旅行/山",
                      attachments=["p1"], created=1700000000, updated=1700000103, star=True, meta={})
        self.b = dict(self.a, id="M2", title="地图", body="中文 - no newline", folder="", star=False,
                      attachments=[], meta={"memos": dict(state="ARCHIVED", parent="m-1")})
        self.f = dict(id="p1", name="山 行.png", data=b"local fixture", mime="image/png")

    def test_memos(self):
        raw = archive.pack([self.a, self.b], [self.f], "memos")
        entries = unpack(raw)
        self.assertEqual(next(iter(entries)), "manifest.json")
        manifest = json.loads(entries["manifest.json"])
        self.assertEqual(manifest["formatVersion"], "1.0")
        self.assertEqual(manifest["counts"], {"memos": 2, "attachments": 1})
        record = json.loads(entries["memos/m-1.json"])
        self.assertEqual(record["relations"], [{"type": "REFERENCE", "memo": "M2"}])
        self.assertEqual(record["visibility"], "PRIVATE")
        self.assertEqual(record["createTime"], "2023-11-14T22:13:20Z")
        self.assertEqual(entries["memos/M2.md"], self.b["body"].encode())
        self.assertEqual(entries["attachments/p1/山 行.png"], self.f["data"])
        n, f, warnings = archive.parse(raw, "memos.zip")
        self.assertEqual(f, [self.f])
        self.assertEqual(warnings, [])
        self.assertEqual(n[1]["meta"]["memos"]["parent"], "m-1")
        self.assertEqual(n[1]["meta"]["memos"]["state"], "ARCHIVED")
        for k in self.a.keys() - {"meta"}:
            self.assertEqual(n[0][k], self.a[k])
        manifest.update(format="memos-archive", formatVersion="1.9")
        record.update(createTime="2023-11-14T22:13:20.900Z", visibility="PUBLIC")
        record["attachments"].append(dict(uid="remote", filename="example.pdf", type="application/pdf",
                                          size=23, externalLink="https://example.org/example.pdf",
                                          createTime=record["createTime"]))
        entries["manifest.json"] = json.dumps(manifest)
        entries["memos/m-1.json"] = json.dumps(record)
        n, f, warnings = archive.parse(zipped(entries), "old.zip")
        self.assertEqual(n[0]["created"], self.a["created"])
        self.assertTrue(warnings)
        self.assertEqual(len(f), 1)
        record = json.loads(unpack(archive.pack(n, f, "memos"))["memos/m-1.json"])
        self.assertEqual(record["visibility"], "PRIVATE")
        self.assertEqual(record["attachments"][1]["uid"], "remote")

    def test_reject_damaged_or_misidentified_archive(self):
        valid = unpack(archive.pack([self.a], [self.f], "memos"))
        for path, data in [
            ("attachments/p1/山 行.png", b"changed"),
            ("memos/m-1.json", b"[]"),
            ("memos/orphan.md", b"no record"),
            ("manifest.json", valid["manifest.json"].replace(b"1.0", b"2.0")),
            ("memos/m-1.json", valid["memos/m-1.json"].replace(b'"m-1"', b'"other"')),
        ]:
            with self.subTest(path=path), self.assertRaises(ValueError):
                archive.parse(zipped(valid | {path: data}), "test.zip")
        del valid["manifest.json"]
        with self.assertRaises(ValueError):
            archive.parse(zipped(valid), "broken.zip")

    def test_vault_round_trip(self):
        for mode in ("markdown", "obsidian"):
            with self.subTest(mode=mode):
                raw = archive.pack([self.a, self.b], [self.f, dict(self.f, id="hidden")], mode)
                entries = unpack(raw)
                md = entries["生活/行程/清单.md"].decode()
                self.assertIn("[[地图|地图]]" if mode == "obsidian" else "../../%E5%9C%B0%E5%9B%BE.md", md)
                self.assertEqual(entries["assets/山 行.png"], self.f["data"])
                self.assertEqual(len(entries), 4)
                n, f, warnings = archive.parse(raw, mode + ".zip")
                self.assertEqual(f, [self.f])
                self.assertEqual(n[0], self.a)
                self.assertEqual(warnings, [])

    def test_obsidian_without_sidecar(self):
        raw = zipped({"项目/a.md": "[[b|其他笔记]] ![[附件.png]]\n```\n[[b]]\n```",
                      "b.md": "笔记", "assets/附件.png": b"not really png", ".obsidian/app.json": "{}"})
        n, f, warnings = archive.parse(raw, "demo.zip")
        self.assertEqual(n[0]["folder"], "项目")
        self.assertIn("[其他笔记](#note-" + n[1]["id"] + ")", n[0]["body"])
        self.assertIn("![附件.png](/home/notes/files/" + f[0]["id"] + ")", n[0]["body"])
        self.assertIn("```\n[[b]]\n```", n[0]["body"])
        self.assertEqual(warnings, [])
        self.assertEqual(archive.parse(raw, "demo.zip")[0], n)

    def test_plain_file_and_duplicate_titles(self):
        n, f, _ = archive.parse("内容\n".encode("utf-8-sig"), "内容.md")
        self.assertEqual(n[0]["body"], "内容\n")
        self.assertEqual(n[0]["id"], archive.parse("内容\n".encode("utf-8-sig"), "内容.md")[0][0]["id"])
        n.append(dict(n[0], id="other"))
        entries = unpack(archive.pack(n, f, "markdown"))
        self.assertIn("内容.md", entries)
        self.assertIn("内容-2.md", entries)

    def test_wiki_relation_and_shared_attachment(self):
        a = dict(self.a, body="[[地图]]、[[地图|导航]]")
        b = dict(self.b, attachments=["p1"])
        raw = archive.pack([a, b], [self.f], "memos")
        notes, files, warnings = archive.parse(raw, "demo.zip")
        self.assertEqual(notes[0]["meta"]["memos"]["relations"], [dict(type="REFERENCE", memo="M2")])
        self.assertEqual(notes[0]["body"], a["body"])
        self.assertEqual(len(files), 2)
        self.assertNotEqual(files[0]["id"], files[1]["id"])
        self.assertEqual(files[0]["data"], files[1]["data"])
        self.assertEqual(warnings, [])

    def test_bad_sidecar_identifiers_and_unreferenced_files(self):
        entries = {"standalone.md": "笔记", "assets/unused.png": b"unused"}
        _, files, warnings = archive.parse(zipped(entries), "example.zip")
        self.assertFalse(files)
        self.assertTrue(warnings)
        entries[".zhixu-index.json"] = json.dumps({"notes": {"standalone.md": {"id": "../unsafe"}}})
        with self.assertRaises(ValueError):
            archive.parse(zipped(entries), "example.zip")

    def test_zip_limits_and_paths(self):
        for path in ("../bad.md", "sub/../bad.md", "/abs.md", "a\\b.md", "a:b.md"):
            with self.subTest(path=path), self.assertRaises(ValueError):
                archive.parse(zipped({path: "x"}), "test.zip")
        symlink = zipfile.ZipInfo("fake.md")
        symlink.external_attr = (stat.S_IFLNK | 0o777) << 16
        with self.assertRaises(ValueError):
            archive.parse(zipped({symlink: "other"}), "test.zip")
        with patch.object(archive, "MAX_ARCHIVE", 512), self.assertRaises(ValueError):
            archive.parse(zipped({"oversized.md": b"a" * 6000}), "test.zip")
        with self.assertRaises(ValueError):
            archive.parse(b"bad", "demo.zip")
        with self.assertRaises(ValueError):
            archive.parse(b"\xff", "demo.md")
