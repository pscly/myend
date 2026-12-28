"""Drive regressions use temporary files and an isolated Flask client."""
import io
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from app import app


class DriveUITest(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.client = app.test_client()
        self.public = self.root / "uploads"
        self.private = self.root / "uploads2"
        self.public.mkdir()
        self.private.mkdir()
        for mock in (patch.object(os.y, "up_files_path", str(self.public)),
                     patch.dict(os.y.config, {"FILES2_PWD": "test-only", "UP_FILE": True}),
                     patch("entities.data_saves.save_data")):
            self.visits = mock.start()
            self.addCleanup(mock.stop)

    def send(self, name, data=b"example", target="/files/up", **fields):
        return self.client.post(target, data={
            "drive_ui":"1", "file":(io.BytesIO(data), name), **fields,
        }, headers={"X-Requested-With":"XMLHttpRequest"}).get_json()

    def test_public_rename_extension_and_collision(self):
        name = "整理笔记"
        first = self.send("a.txt", file_name=name)
        self.assertEqual(first["filename"], name + ".txt")
        second = self.send("a.txt", b"next", file_name=name)
        self.assertEqual(second["filename"], name + " (1).txt")
        self.assertTrue(second["renamed"])
        self.assertEqual((self.public / first["filename"]).read_bytes(), b"example")
        self.assertEqual((self.public / second["filename"]).read_bytes(), b"next")

    def test_empty_upload_has_actionable_message(self):
        result = self.send("empty.txt", b"")
        self.assertFalse(result["ok"])
        self.assertIn("为空", result["message"])
        self.assertEqual(list(self.public.iterdir()), [])

    def test_guest_private_retry_and_log_redaction(self):
        self.assertFalse(self.send("a.txt",target="/files2/up",pwd="wrong")["ok"])
        self.assertEqual(list(self.private.iterdir()), [])
        self.assertTrue(self.send("a.txt",target="/files2/up",pwd="test-only")["ok"])
        self.assertEqual((self.private / "a.txt").read_bytes(), b"example")
        self.assertEqual(list(self.public.iterdir()), [])
        self.client.get("/files2/?pwd=test-only")
        for call in self.visits.call_args_list:
            self.assertNotIn("test-only", str(call.args[0]))

    def test_encoded_filename_and_html_fallback(self):
        name = "日记 #1&2%.md"
        response = self.client.post("/files/up",data={
            "drive_ui":"1", "file":(io.BytesIO(b"hello"),name)
        })
        self.assertIn("上传成功",response.get_data(as_text=True))
        listing = self.client.get("/files/").get_data(as_text=True)
        self.assertIn("%231%262%25.md",listing)
        self.assertIn("5 B",listing)
        self.assertIn("fileOrder",listing)

    def test_guest_access_headers(self):
        response = self.client.get("/files2/up")
        self.assertTrue(response.cache_control.no_store)
        self.assertEqual(response.headers["Referrer-Policy"], "no-referrer")

    def test_empty_drive_has_clear_action(self):
        html = self.client.get("/files/").get_data(as_text=True)
        self.assertIn("上传第一个文件",html)
        self.assertIn('href="/files/up"',html)
