import io
import unittest
from unittest.mock import patch
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from PIL import Image
from app import app
from entities.ysqlite import YSqlite1
from zhixu import check
from zhixu.store import connect, install, seed


def task(key="a", **fields):
    return dict(id=key, parent="", title="准备出行", note="", important=False,
                folded=False, done=0, due="") | fields


class BoardTests(unittest.TestCase):
    def test_all_account_types_and_legacy(self):
        for owner in (True, False):
            home = seed([] if owner else None)
            self.assertEqual(home["todo"], {"todos": [], "lists": []})
            home["landing"] = "@todo"
            home["todo"] = dict(todos=[task(bucket="学习"), task("b", parent="a")], lists=["学习"])
            check(home, owner)
            del home["todo"]
            home["pages"].pop()
            check(home, owner)

    def test_home_category_preferences(self):
        from zhixu import transfer
        import json
        b = dict(lists=["工作", "生活"], todos=[task(bucket="工作")], homeHidden=["工作", ""])
        check(seed([]) | {"todo": b}, True)
        for bad in [None, "工作", ["工作", "工作"], ["失效分类"], [{}]]:
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                check(seed([]) | {"todo": dict(b, homeHidden=bad)}, True)
        incoming = transfer.parse(json.dumps(b).encode(), "json", 0)
        empty = dict(lists=[], todos=[])
        transfer.append(empty, incoming)
        self.assertEqual(empty, b)
        existing = dict(lists=["工作"], todos=[])
        transfer.append(existing, incoming)
        self.assertNotIn("homeHidden", existing)

    def test_invalid_boards(self):
        for data in [
            dict(todos=[task(bucket="gone")], lists=[]),
            dict(todos=[task(),task("b",parent="a",bucket="A")], lists=["A"]),
            dict(todos=[task()], lists=["A","A"]), dict(todos=[],lists=["*"]),
            dict(todos=[task(images=["not-an-id"])],lists=[]),
            dict(todos=[task(images=["a"*32]*2)],lists=[]),
            dict(todos=[task(images=[uuid4().hex for _ in range(10)])],lists=[]),
        ]:
            with self.subTest(data=data), self.assertRaises(ValueError):
                check(seed() | {"todo":data},False)


class TestImages(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        db_path = str(Path(folder.name)/"test.db")
        init = YSqlite1.__init__
        self.objects = {}
        for ctx in (patch.object(YSqlite1, "__init__",lambda obj:init(obj,db_path)),
                    patch.dict(app.config, TESTING=True, SECRET_KEY="test", TODO_COS_PROVIDER=lambda:(self,"test"))):
            ctx.start()
            self.addCleanup(ctx.stop)
        install()
        with closing(connect()) as db,db:
            db.executemany("INSERT INTO users(id,name,is_ban) VALUES(?,?,0)",[(1,"A"),(2,"B")])
        self.a,self.b=app.test_client(),app.test_client()
        self.headers={"X-Session":"test-stamp"}
        for client,name in [(self.a,"A"),(self.b,"B")]:
            with client.session_transaction() as session:
                session.update(_user_id=name,stamp="test-stamp")
            client.get("/home")
        data=io.BytesIO()
        Image.new("RGB",(16,12),"white").save(data,"PNG")
        self.data=data.getvalue()

    def put_object(self,Key,Body,**kwargs):
        self.objects[Key]=Body

    def get_object(self,Key,**kwargs):
        from types import SimpleNamespace
        return {"Body": SimpleNamespace(get_raw_stream=lambda: io.BytesIO(self.objects[Key]))}

    def upload(self):
        return self.a.post("/api/todo/images",data=self.data,content_type="image/png",headers=self.headers)

    def test_auth_and_media_type(self):
        self.assertEqual(self.a.post("/api/todo/images").status_code,401)
        self.assertEqual(self.a.post("/api/todo/images",headers=self.headers,content_type="image/svg+xml").status_code,415)
        self.assertEqual(self.a.post("/api/todo/images",headers=self.headers,content_type="image/png",data=b"bad").status_code,422)
        self.assertEqual(len(self.objects),0)

    def test_cos_error_no_reference(self):
        with patch.object(self,"put_object",side_effect=OSError):
            self.assertEqual(self.upload().status_code,502)
        with closing(connect()) as db:
            self.assertEqual(db.execute("SELECT count(*) FROM todo_images").fetchone()[0],0)

    def test_access_and_sync(self):
        response=self.upload()
        self.assertEqual(response.status_code,201)
        key=response.get_json()["id"]
        path="/home/todo/images/"+key
        self.assertEqual(self.b.get(path).status_code,404)
        self.assertEqual(app.test_client().get(path).status_code,401)
        r=self.a.get(path)
        self.assertEqual(r.status_code,200)
        self.assertIn("no-store",r.headers["Cache-Control"])
        self.assertEqual(Image.open(io.BytesIO(r.data)).size,(16,12))
        self.assertNotEqual(r.data,next(iter(self.objects.values())))
        home=seed()
        home["todo"]["todos"]=[task(images=[key])]
        for client,code in [(self.b,422),(self.a,200)]:
            payload=dict(base=1,change=str(uuid4()),data=home)
            self.assertEqual(client.put("/api/home",headers=self.headers,json=payload).status_code,code)
        saved=self.a.get("/api/home",headers=self.headers).get_json()
        self.assertEqual(saved["data"]["todo"],home["todo"])

    def test_authorized_zip_includes_decrypted_attachment(self):
        import zipfile
        key=self.upload().get_json()["id"]
        home=seed()
        home["todo"]["todos"]=[task(images=[key])]
        self.assertEqual(self.a.put("/api/home",headers=self.headers,json=dict(base=1,change=str(uuid4()),data=home)).status_code,200)
        r=self.a.get("/api/todo/export?format=zip",headers=self.headers)
        with zipfile.ZipFile(io.BytesIO(r.data)) as z:
            path="images/"+key+".webp"
            self.assertIn(path,z.read("tasks.md").decode())
            self.assertEqual(Image.open(io.BytesIO(z.read(path))).size,(16,12))
        token=self.a.post("/api/todo/tokens",headers=self.headers,json={"label":"image","scopes":["images"]}).get_json()["token"]
        client=app.test_client()
        result=client.get("/api/v1/todo/images/"+key,headers={"Authorization":"Bearer "+token})
        self.assertEqual(result.status_code,200)
        self.assertEqual(result.mimetype,"image/webp")
