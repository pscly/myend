"""Authenticated dashboard, isolated HTML widgets and per-widget JSON storage."""
from contextlib import closing
from datetime import datetime, timedelta
import json
import re
import time
import secrets
from flask import Blueprint, request, jsonify, Response
from flask_login import current_user
from . import balances, module_store as store
from .store import connect

api = Blueprint("modules", __name__, url_prefix="/api/modules")


@api.errorhandler(store.Problem)
def problem(error):
    return jsonify(error=str(error)), error.status


def body():
    request.max_content_length = 2 * store.MB
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise store.Problem("需要 JSON 对象")
    return data


def string(data, field, limit):
    value = data.get(field)
    if not isinstance(value, str) or not value.strip() or len(value) > limit or "\0" in value:
        raise store.Problem("请检查输入内容和长度")
    try:
        value.encode()
    except UnicodeError:
        raise store.Problem("无效字符") from None
    return value


@api.get("/navigation")
def navigation():
    # The cover only needs tab labels. Do not read provider history or widget source.
    with store.db() as c:
        rows = c.execute("""SELECT id,title FROM modules
                            WHERE owner=? AND provider='html' ORDER BY rowid""",
                         (current_user.key,))
        return jsonify([dict(row) for row in rows])


@api.get("")
def dashboard():
    owner = current_user.key
    today = datetime.now(balances.CST).date()
    start = (today - timedelta(days=89)).isoformat()
    with store.db() as c:
        used, mb = store.usage(c, owner)
        if request.args.get("view") == "html":
            rows = c.execute("""SELECT id,title,provider,pinned,height,rev FROM modules
                                WHERE owner=? AND provider='html' ORDER BY rowid""", (owner,))
            return jsonify(items=[dict(row) for row in rows], used=used, mb=mb)
        items = []
        for row in c.execute("""SELECT id,title,provider,pinned,height,rev,attempted,error,paused
                                FROM modules WHERE owner=? ORDER BY rowid""", (owner,)):
            item = dict(row)
            if row["provider"] != "html":
                item.update(balance={}, usage={})
                for kind, name, data in c.execute("""
                  SELECT kind,name,data FROM records WHERE module=? AND kind IN ('balance','usage')
                  AND name>=? ORDER BY name""", (row["id"], start)):
                    item[kind][name] = json.loads(data)
                if not item["balance"]:
                    last = c.execute("""SELECT name,data FROM records WHERE module=? AND
                                        kind='balance' ORDER BY name DESC LIMIT 1""", (row["id"],)).fetchone()
                    if last:
                        item["balance"][last[0]] = json.loads(last[1])
            items.append(item)
    return jsonify(items=items, used=used, mb=mb, today=today.isoformat(),
                   providers={k: v[0] for k, v in balances.providers().items()})


def save(owner, data, mid=None):
    creating = mid is None
    mid = mid or secrets.token_hex(12)
    with store.db(True, owner) as c:
        if creating:
            if c.execute("SELECT count(*) FROM modules WHERE owner=?", (owner,)).fetchone()[0] >= 48:
                raise store.Problem("每个账号最多 48 个模块")
            provider = string(data, "provider", 32)
            if provider != "html" and provider not in balances.providers():
                raise store.Problem("未知站点")
            if provider != "html" and c.execute(
                    "SELECT count(*) FROM modules WHERE owner=? AND secret IS NOT NULL", (owner,)
            ).fetchone()[0] >= 16:
                raise store.Problem("每个账号最多 16 个站点")
            c.execute("""INSERT INTO modules(id,owner,title,provider,html,height,pinned)
                         VALUES(?,?,'',?,'',180,1)""", (mid, owner, provider))
        row = store.owned(c, owner, mid)
        if not creating and data.get("rev") != row["rev"]:
            raise store.Problem("模块已更新，请重新打开看板", 409)
        title = string(data, "title", 64).strip() if creating or "title" in data else row["title"]
        pinned = data.get("pinned", bool(row["pinned"]))
        height = data.get("height", row["height"])
        if type(pinned) is not bool or type(height) is not int or not 100 <= height <= 800:
            raise store.Problem("请检查模块高度或显示设置")
        html = row["html"]
        provider = row["provider"]
        changed = False
        if provider == "html":
            if creating or "html" in data:
                html = string(data, "html", 256000)
        elif creating or data.get("token"):
            token = string(data, "token", 512).strip()
            if not re.fullmatch(r"[!-~]{8,512}", token):
                raise store.Problem("请检查 API Key")
            endpoint = balances.providers().get(provider)
            if not endpoint:
                raise store.Problem("站点已下线")
            now = int(time.time())
            c.execute("DELETE FROM checks WHERE moment<=?", (now - 60,))
            if c.execute("SELECT count(*) FROM checks WHERE owner=?", (owner,)).fetchone()[0] >= 8:
                raise store.Problem("密钥更新频繁，请一分钟后再试", 429)
            c.execute("INSERT INTO checks VALUES (?,?)", (owner, now))
            secret = store.seal(owner, mid, provider, endpoint[1], token)
            c.execute("UPDATE modules SET secret=?,paused=0,attempted=0,error=NULL WHERE id=?", (secret, mid))
            changed = True
        c.execute("UPDATE modules SET title=?,pinned=?,height=?,html=?,rev=rev+1 WHERE id=?",
                  (title, pinned, height, html, mid))
    if changed:
        try:
            balances.refresh(owner, mid)
        except store.Problem:
            pass  # Persisted error is displayed on the card; do not recreate the record.
    return mid


@api.post("")
def create():
    return jsonify(id=save(current_user.key, body())), 201


@api.route("/<mid>", methods=["GET", "PATCH", "DELETE"])
def module(mid):
    owner = current_user.key
    if request.method == "PATCH":
        return jsonify(id=save(owner, body(), mid))
    with store.db(request.method == "DELETE") as c:
        row = store.owned(c, owner, mid)
        if request.method == "GET":
            return jsonify(html=row["html"], rev=row["rev"])
        if body().get("rev") != row["rev"]:
            raise store.Problem("模块已更新，请重新打开看板", 409)
        c.execute("DELETE FROM modules WHERE id=?", (mid,))
        return "", 204


@api.post("/<mid>/refresh")
def refresh(mid):
    balances.refresh(current_user.key, mid)
    return "", 204


@api.post("/<mid>/data")
def storage(mid):
    owner = current_user.key
    data = body()
    op = data.get("op")
    write = op in ("set", "delete")
    with store.db(write, owner if write else None) as c:
        if store.owned(c, owner, mid)["provider"] != "html":
            raise store.Problem("仅 HTML 模块可以使用数据存储")
        if op == "keys":
            return jsonify(result=[r[0] for r in c.execute(
                "SELECT name FROM records WHERE module=? AND kind='kv' ORDER BY name", (mid,))])
        key = string(data, "key", 128)
        args = (mid, key)
        if op == "get":
            row = c.execute("SELECT data FROM records WHERE module=? AND kind='kv' AND name=?", args).fetchone()
            return jsonify(result=json.loads(row[0]) if row else None)
        if op == "set" and "value" in data:
            store.put(c, mid, "kv", key, data["value"])
        elif op == "delete":
            c.execute("DELETE FROM records WHERE module=? AND kind='kv' AND name=?", args)
        else:
            raise store.Problem("无效的数据操作")
    return jsonify(result=True)


@api.route("/admin/quotas", methods=["GET", "POST"])
def quotas():
    if not current_user.admin:
        raise store.Problem("仅管理员可用", 403)
    with closing(connect()) as users:
        accounts = dict(users.execute("SELECT id,name FROM users ORDER BY id"))
    with store.db(request.method == "POST") as c:
        if request.method == "POST":
            data = body()
            uid, mb = data.get("uid"), data.get("mb")
            if type(uid) is not int or uid not in accounts or type(mb) is not int or not 0 <= mb <= 10240:
                raise store.Problem("请检查账号及配额（0–10240 MB）")
            c.execute("INSERT OR REPLACE INTO limits VALUES(?,?)", (uid, mb))
        return jsonify([dict(uid=uid, name=name, used=size, mb=limit)
                        for uid, name in accounts.items() for size, limit in [store.usage(c, uid)]])


def frame():
    # Static shell, no session material. Parent grants one private port bound to one widget.
    response = Response("""<!doctype html><meta charset=utf-8><script>
    addEventListener('message', event => {
      if (event.source !== parent || !event.ports[0]) return
      const port = event.ports[0], pending = new Map()
      let serial = 0
      port.onmessage = ({data}) => {
        const task = pending.get(data.id)
        if(!task) return
        pending.delete(data.id)
        if(data.error) task.reject(new Error(data.error))
        else task.resolve(data.result)
      }
      function call(op,key,value) {
        return new Promise((resolve,reject)=>{
          const id = ++serial
          port.postMessage({op,key,value,id})
          pending.set(id,{resolve,reject})
        })
      }
      window.zx = Object.freeze({get:k=>call('get',k), set:(k,v)=>call('set',k,v),
        delete:k=>call('delete',k), keys:()=>call('keys')})
      document.open()
      document.write('<!doctype html><meta charset=utf-8><style>body{margin:0;font:15px/1.5 sans-serif;color:#15473b}</style>'+event.data)
      document.close()
    }, {once:true})
    </script>""", mimetype="text/html")
    response.headers["Content-Security-Policy"] = (
        "sandbox allow-scripts; default-src 'none'; script-src 'unsafe-inline'; "
        "style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; "
        "form-action 'none'; frame-ancestors 'self'"
    )
    return response
