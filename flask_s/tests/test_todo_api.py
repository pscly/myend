import io
import json
import tempfile
import unittest
import zipfile
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from app import app
from entities.ysqlite import YSqlite1
from zhixu.store import connect, install
from zhixu.todo_api import BASE

TOKEN="/api/todo/tokens"
TASKS=BASE+"/tasks"


class TestTaskApi(unittest.TestCase):
    def setUp(self):
        folder=tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        path=str(Path(folder.name)/"api.db")
        original=YSqlite1.__init__
        for ctx in (patch.object(YSqlite1,"__init__",lambda obj:original(obj,path)),
                    patch.dict(app.config,TESTING=True,SECRET_KEY="api-test-only")):
            ctx.start()
            self.addCleanup(ctx.stop)
        install()
        with closing(connect()) as db,db:
            db.executemany("INSERT INTO users(id,name,is_ban) VALUES(?,?,0)",[(1,"A"),(2,"B")])
        self.a,self.b,self.client=(app.test_client() for _ in range(3))
        self.session={"X-Session":"demo"}
        for user,client in [("A",self.a),("B",self.b)]:
            with client.session_transaction() as session:
                session.update(_user_id=user,stamp="demo")
            self.assertEqual(client.get("/home").status_code,200)
        self.token=self.issue(["write","delete","images"])
        self.auth=self.headers(self.token)

    def issue(self,scopes):
        r=self.a.post(TOKEN,headers=self.session,json=dict(label="demo",days=7,scopes=scopes))
        self.assertEqual(r.status_code,201)
        return r.get_json()

    def headers(self,token,rev=None):
        h={"Authorization":"Bearer "+token["token"]}
        if rev is not None:
            h["If-Match"]=f'"{rev}"'
        return h

    def test_key_scope(self):
        self.assertEqual(self.client.get(BASE+"/openapi.json").status_code,200)
        external = {"Sec-Fetch-Site": "cross-site"}
        for path in ("/openapi.json", "/guide"):
            self.assertEqual(self.client.get(BASE+path, headers=external).status_code, 200)
        self.assertEqual(self.client.get(TASKS, headers=external).status_code, 403)
        self.assertEqual(self.client.get(TASKS).status_code,401)
        self.assertEqual(self.a.get(TASKS,headers=self.session).status_code,401)
        self.assertEqual(self.client.get("/api/home",headers=self.auth).status_code,401)
        self.assertEqual(self.client.get(TOKEN,headers=self.auth).status_code,401)
        self.assertEqual(self.client.post(TOKEN,headers=self.auth,json={}).status_code,401)
        ro=self.issue([])
        self.assertEqual(self.client.get(TASKS,headers=self.headers(ro)).status_code,200)
        self.assertEqual(self.client.post(TASKS,headers=self.headers(ro,1),json={"title":"NO"}).status_code,403)
        self.assertEqual(self.client.get(BASE+"/export?format=zip",headers=self.headers(ro)).status_code,403)
        self.assertEqual(self.client.get(BASE+"/images/test",headers=self.headers(ro)).status_code,403)
        self.assertNotIn(ro["token"],self.a.get(TOKEN,headers=self.session).get_data(as_text=True))
        self.assertEqual(self.b.delete(TOKEN+"/"+ro["id"],headers=self.session).status_code,404)
        self.assertEqual(self.a.delete(TOKEN+"/"+ro["id"],headers=self.session).status_code,204)
        self.assertEqual(self.client.get(TASKS,headers=self.headers(ro)).status_code,401)

    def test_expiry_and_ban(self):
        with closing(connect()) as db,db:
            db.execute("UPDATE todo_tokens SET expires=1")
        self.assertEqual(self.client.get(TASKS,headers=self.auth).status_code,401)
        token=self.issue([])
        with closing(connect()) as db,db:
            db.execute("UPDATE users SET is_ban=1")
        self.assertEqual(self.client.get(TASKS,headers=self.headers(token)).status_code,401)

    def test_optimistic_api(self):
        get=self.client.get(TASKS,headers=self.auth)
        self.assertEqual(get.headers["ETag"],'"1"')
        self.assertNotIn("pages",get.get_json())
        self.assertEqual(self.client.post(TASKS,headers=self.auth,json={"title":"x"}).status_code,428)
        def write(path,n,doc,method="POST"):
            return self.client.open(path,method=method,headers=self.headers(self.token,n),json=doc)
        self.assertEqual(write(BASE+"/lists",1,{"name":"旅行"}).status_code,201)
        parent=write(TASKS,2,{"title":"出发","bucket":"旅行","important":True}).get_json()["task"]["id"]
        child=write(TASKS,3,{"title":"买票","parent":parent}).get_json()["task"]["id"]
        self.assertEqual(write(TASKS,3,{"title":"stale"}).status_code,412)
        self.assertEqual(write(TASKS,4,{"title":"Bad","due":"2026-02-30"}).status_code,422)
        self.assertEqual(write(TASKS,4,{"title":"Bad","owner":2}).status_code,422)
        self.assertEqual(write(TASKS+"/"+parent,4,{"parent":child},"PATCH").status_code,422)
        self.assertEqual(write(TASKS+"/"+parent,4,{"completed":True},"PATCH").status_code,409)
        self.assertEqual(write(TASKS+"/"+parent+"?cascade=1",4,{"completed":True},"PATCH").status_code,200)
        self.assertEqual(self.client.get(TASKS+"?view=done&list=旅行",headers=self.auth).get_json()["total"],2)
        self.assertEqual(write(TASKS+"/"+child,5,{"completed":False},"PATCH").status_code,200)
        self.assertEqual(self.client.get(TASKS+"?view=open",headers=self.auth).get_json()["total"],2)
        self.assertEqual(self.a.get("/api/home",headers=self.session).get_json()["rev"],6)
        self.assertEqual(self.b.get("/api/home",headers=self.session).get_json()["data"]["todo"]["todos"],[])
        writer=self.issue(["write"])
        self.assertEqual(self.client.delete(TASKS+"/"+child,headers=self.headers(writer,6)).status_code,403)
        self.assertEqual(write(TASKS+"/"+parent,6,None,"DELETE").status_code,409)
        self.assertEqual(write(TASKS+"/"+parent+"?cascade=1",6,None,"DELETE").get_json()["deleted"],2)

    def test_transfers(self):
        root=BASE+"/import?format="
        content="## 计划\n- [ ] =item ⏫ 📅 2028-02-29\n  > 笔记\n  - [x] 子任务"
        r=self.client.post(root+"md",headers=self.auth,data=content)
        self.assertEqual(r.get_json()["added"],2)
        self.assertEqual(self.client.get(TASKS,headers=self.auth).get_json()["total"],0)
        self.assertEqual(self.client.post(root+"md&preview=0",headers=self.headers(self.token,1),data=content).status_code,200)
        for fmt in ["json","csv","md","zip"]:
            r=self.client.get(BASE+"/export?format="+fmt,headers=self.auth)
            self.assertEqual(r.status_code,200)
            if fmt=="zip":
                self.assertEqual(set(zipfile.ZipFile(io.BytesIO(r.data)).namelist()),{"tasks.md","tasks.json"})
                continue
            if fmt=="csv":
                self.assertIn(b"'=item",r.data)
            if fmt=="json":
                board=json.loads(r.data)
                self.assertEqual(board["todos"][1]["parent"],board["todos"][0]["id"])
                self.assertNotIn("pages",board)
                self.assertNotIn("stamp",board)
                repeat=self.client.post(root+"json",headers=self.auth,data=r.data)
                self.assertEqual(repeat.get_json()["skipped"],2)
            preview=self.b.post("/api/todo/import?format="+fmt,headers=self.session,data=r.data)
            self.assertEqual(preview.get_json()["added"],2)
