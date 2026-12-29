"""Public task-only API and session-only management. No cookie fallback for AI clients."""
from contextlib import closing
import csv
from datetime import datetime, timedelta, timezone
import hashlib
import json
import re
import secrets
import time
from uuid import uuid4

from flask import Blueprint, Response, abort, g, jsonify, request
from flask_login import current_user
from werkzeug.exceptions import HTTPException

from . import attachments, transfer
from .store import connect, save_home
from .todos import prepare_home, validate_board

BASE = "/api/v1/todo"
api = Blueprint("todo_api", __name__, url_prefix=BASE)
web = Blueprint("todo_web", __name__, url_prefix="/api/todo")
RIGHTS = {"read", "write", "delete", "images"}
CHINA = timezone(timedelta(hours=8))
INVALID = (KeyError, ValueError, TypeError, AttributeError, RecursionError, OverflowError, csv.Error)


@api.errorhandler(HTTPException)
@web.errorhandler(HTTPException)
def problem(exc):
    response = jsonify(error=exc.description, status=exc.code)
    if exc.code==401:
        response.headers["WWW-Authenticate"]='Bearer realm="zhixu-todo"'
    return response, exc.code


@web.before_request
def session_access():
    # Parent blueprint already checks the session and X-Session header.
    g.owner=current_user.key
    g.rights=RIGHTS


@web.route("/tokens", methods=["GET","POST"])
def tokens():
    with closing(connect()) as db, db:
        if request.method=="GET":
            rows=db.execute("SELECT id,label,scopes,created,expires,last_used FROM todo_tokens WHERE owner=? ORDER BY created DESC", (g.owner,))
            return jsonify(tokens=[dict(r)|{"scopes":json.loads(r["scopes"])} for r in rows])
        data=request.get_json()
        try:
            label=data["label"].strip()
            scopes=set(data.get("scopes",["read"])) | {"read"}
            days=data.get("days",30)
            if (not 1<=len(label)<=48 or type(days) is not int or not 1<=days<=365
                or not scopes<=RIGHTS or ("delete" in scopes and "write" not in scopes)):
                abort(422)
        except INVALID:
            abort(422)
        raw="zx_"+secrets.token_urlsafe(32)
        key=secrets.token_hex(8)
        now=int(time.time())
        expires=now+days*86400
        db.execute("INSERT INTO todo_tokens VALUES(?,?,?,?,?,?,?,NULL)",
                   (key,g.owner,label,hashlib.sha256(raw.encode()).hexdigest(),json.dumps(sorted(scopes)),now,expires))
        return jsonify(id=key,token=raw,expires=expires),201


@web.delete("/tokens/<key>")
def revoke(key):
    with closing(connect()) as db,db:
        if not db.execute("DELETE FROM todo_tokens WHERE owner=? AND id=?", (g.owner,key)).rowcount:
            abort(404)
    return "",204


@api.before_request
def authenticate():
    if request.endpoint in ('zhixu.todo_api.specification','zhixu.todo_api.guide'):
        return
    header=request.headers.get("Authorization","")
    if not re.fullmatch(r"Bearer zx_[A-Za-z0-9_-]{43}",header):
        abort(401)
    digest=hashlib.sha256(header[7:].encode()).hexdigest()
    now=int(time.time())
    with closing(connect()) as db,db:
        row=db.execute("""SELECT t.* FROM todo_tokens t JOIN users u ON t.owner=u.id
            WHERE t.digest=? AND t.expires>? AND COALESCE(u.is_ban,0)=0""",(digest,now)).fetchone()
        if not row:
            abort(401)
        g.owner=row["owner"]
        g.rights=set(json.loads(row["scopes"]))
        if not row["last_used"] or row["last_used"]<now-60:
            db.execute("UPDATE todo_tokens SET last_used=? WHERE id=?",(now,row["id"]))


def require(scope):
    if scope not in g.rights:
        abort(403,description="Required scope: "+scope)


def load(db):
    row=db.execute("SELECT rev,body FROM homes WHERE owner=?", (g.owner,)).fetchone()
    if row is None:
        abort(404)
    return row["rev"],prepare_home(json.loads(row["body"]))


def reply(rev,status=200,**data):
    response=jsonify(rev=rev,**data)
    response.set_etag(str(rev))
    return response,status


def safe_task(t):
    if "images" in g.rights:
        return t
    return {k:v for k,v in t.items() if k!="images"}


def mutate(fn, status=200, preview=False):
    require("write")
    with closing(connect()) as db,db:
        if not preview:
            db.execute("BEGIN IMMEDIATE")
        rev,home=load(db)
        if not preview:
            if "If-Match" not in request.headers:
                abort(428,description='Send If-Match with the ETag from a fresh GET')
            if request.headers.get("If-Match")!='"'+str(rev)+'"':
                abort(412,description="The home changed. Read the latest revision before retrying.")
        board=home["todo"]
        try:
            result=fn(board)
            validate_board(board)
            attachments.check_references(db,g.owner,home)
            raw=json.dumps(home,ensure_ascii=False,allow_nan=False)
            if len(raw.encode())>8*1024*1024-1024:
                abort(413)
        except INVALID:
            abort(422,description="Invalid fields, date, parent hierarchy or attachment reference")
        if preview:
            return reply(rev,preview=True,**result)
        if "added" in result and not (result["added"] or result["lists"]):
            return reply(rev,**result)
        save_home(db,g.owner,rev,raw,str(uuid4()))
        return reply(rev+1,status,**result)


def lookup(tasks,key):
    task=next((t for t in tasks if t["id"]==key),None)
    if task is None:
        abort(404)
    return task


def descendants(tasks,key):
    children={}
    for t in tasks:
        children.setdefault(t["parent"],[]).append(t)
    found=set()
    stack=[key]
    while stack:
        item=stack.pop()
        if item in found:
            raise ValueError()
        found.add(item)
        stack.extend(c["id"] for c in children.get(item,[]))
    return found


def change_task(board,key=None):
    tasks=board["todos"]
    t=lookup(tasks,key) if key else dict(id=uuid4().hex,parent="",title="",due="",important=False,
                                       note="",done=0,folded=False)
    cascade=request.args.get("cascade")=="1"
    if request.method=="DELETE":
        require("delete")
        cut=descendants(tasks,key)
        if len(cut)>1 and not cascade:
            abort(409,description="Has children. Use cascade=1 to delete this branch.")
        board["todos"]=[x for x in tasks if x["id"] not in cut]
        return dict(deleted=len(cut))
    body=request.get_json()
    if not isinstance(body,dict) or not body or set(body)-{"title","note","parent","due","important","completed","bucket","images","folded"}:
        abort(422)
    if "images" in body:
        require("images")
    if "completed" in body and not isinstance(body["completed"],bool):
        abort(422)
    completed=body.pop("completed",None)
    if not key:
        tasks.append(t)
    t.update(body)
    if "bucket" in body and (not isinstance(body["bucket"],str) or (t["parent"] and body["bucket"])):
        abort(422)
    if t["parent"] or not t.get("bucket"):
        t.pop("bucket",None)
    if completed is not None:
        cut=descendants(tasks,t["id"])
        unfinished=[x for x in tasks if x["id"] in cut and x is not t and not x["done"]]
        if completed and unfinished and not cascade:
            abort(409,description="Has unfinished children. Use cascade=1 to complete the branch.")
        t["done"]=(t["done"] or int(time.time()*1000)) if completed else 0
        if completed:
            for x in unfinished:
                x["done"]=t["done"]
    if not t["done"]:
        cur=t
        for _ in range(8):
            if not cur["parent"]:
                break
            cur=lookup(tasks,cur["parent"])
            cur["done"]=0
    return dict(task=safe_task(t))


@api.route("/tasks",methods=["GET","POST"])
@api.route("/tasks/<key>",methods=["GET","PATCH","DELETE"])
def tasks(key=None):
    if request.method not in ("GET","HEAD"):
        return mutate(lambda board:change_task(board,key), 201 if key is None else 200)
    with closing(connect()) as db:
        rev,home=load(db)
    rows=home["todo"]["todos"]
    if key is not None:
        return reply(rev,task=safe_task(lookup(rows,key)))
    now=datetime.now(CHINA).date()
    view=request.args.get("view","all")
    filters={"all":lambda t:True,"open":lambda t:not t["done"],"done":lambda t:bool(t["done"]),
             "today":lambda t:not t["done"] and t["due"]==now.isoformat(),
             "overdue":lambda t:not t["done"] and bool(t["due"]) and t["due"]<now.isoformat(),
             "week":lambda t:not t["done"] and now.isoformat()<=t["due"]<=(now+timedelta(days=6)).isoformat(),
             "important":lambda t:not t["done"] and t["important"]}
    if view not in filters:
        abort(400)
    q=request.args.get("q","").casefold()
    bucket=request.args.get("list")
    by_id={t["id"]:t for t in rows}
    def match(t):
        if not filters[view](t) or q not in (t["title"]+" "+t["note"]).casefold():
            return False
        while t["parent"]:
            t=by_id[t["parent"]]
        return bucket is None or t.get("bucket","")==bucket
    selected=[safe_task(t) for t in rows if match(t)]
    offset=request.args.get("offset",0,type=int)
    limit=request.args.get("limit",100,type=int)
    if offset<0 or not 1<=limit<=500:
        abort(400)
    return reply(rev,tasks=selected[offset:offset+limit],total=len(selected),offset=offset,limit=limit)


@api.route("/lists",methods=["GET","POST"])
def lists():
    if request.method=="POST":
        def create(board):
            name=request.get_json()["name"].strip()
            board["lists"].append(name)
            return dict(name=name)
        return mutate(create,201)
    with closing(connect()) as db:
        rev,home=load(db)
    return reply(rev,lists=home["todo"]["lists"])


@api.post("/images")
def upload():
    require("write")
    require("images")
    return attachments.upload_for(g.owner)


@api.get("/images/<key>")
def download(key):
    require("images")
    with closing(connect()) as db:
        _,home=load(db)
    if not any(key in task.get("images",[]) for task in home["todo"]["todos"]):
        abort(404)
    return attachments.image_for(g.owner,key)


@web.get("/export")
@api.get("/export")
def export_data():
    fmt=request.args.get("format","json")
    if fmt=="zip":
        require("images")
    with closing(connect()) as db:
        rev,home=load(db)
    board=home["todo"]
    board["todos"]=[safe_task(t) for t in board["todos"]]
    try:
        body,mime=transfer.export_board(board,fmt,lambda key:attachments.image_for(g.owner,key).data)
    except INVALID:
        abort(422,description="Unknown format, or archive exceeds 100 images / 64 MiB")
    response=Response(body,mimetype=mime)
    response.headers["Content-Disposition"]=f'attachment; filename="zhixu-todo-{rev}.{fmt}"'
    response.set_etag(str(rev))
    return response


@web.post("/import")
@api.post("/import")
def import_data():
    require("write")
    fmt=request.args.get("format","json")
    preview=request.args.get("preview","1")!="0"
    try:
        incoming=transfer.parse(request.get_data(cache=False),fmt,int(time.time()*1000))
    except INVALID:
        abort(422,description="Invalid task data. Use UTF-8 JSON, CSV or Markdown.")
    if any(t.get("images") for t in incoming["todos"]):
        require("images")
    return mutate(lambda board:transfer.append(board,incoming),preview=preview)


@api.get("/openapi.json")
def specification():
    from .specification import document
    return jsonify(document(BASE))


@api.get("/guide")
def guide():
    from pathlib import Path
    return Response(Path(__file__).with_name("API.md").read_text(), mimetype="text/plain")
