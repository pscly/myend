"""Use the site's existing users database. No separate credentials or sessions."""
import json
import secrets
import sqlite3
import time
from contextlib import closing
from entities.ysqlite import YSqlite1


def connect():
    db = sqlite3.connect(YSqlite1().db_path, timeout=6)
    db.row_factory = sqlite3.Row
    return db


def seed(links=None):
    owner = links is not None
    links = links or []
    return dict(
        theme=2 if owner else 4,
        scene=0,
        weather="12° 多云",
        place=dict(city="成都", lon=104.0665),
        rule="midnight",
        hide=[],
        list=False,
        scale=1,
        spaces=[],
        todo=dict(todos=[], lists=[]),
        company=dict(
            id="office",
            name="公司空间",
            parentId="home",
            slot=0,
            items=[i for i in links if i["company"]],
        )
        if owner
        else None,
        pages=[
            dict(
                id="home",
                name="工作导航" if owner else "我的收藏",
                items=[i for i in links if not i["company"]],
            ),
            dict(
                id="sky",
                name="时令历书",
                items=[dict(id="lun", kind="almanac", title="节气与时辰")],
            ),
            dict(id="notes", name="随手记", items=[]),
        ],
    )


def install(owner=None, links=None, sites=None):
    """Idempotent schema setup. Never overwrite a saved home or an invite."""
    with closing(connect()) as db, db:
        db.executescript("""
        BEGIN IMMEDIATE;
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,name str,pwd str,user_type int,is_ban int);
        CREATE TABLE IF NOT EXISTS theme_owner(account INTEGER PRIMARY KEY, sites TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS registration(id INTEGER PRIMARY KEY,mode TEXT,invite TEXT);
        CREATE TABLE IF NOT EXISTS journal(owner INTEGER,id TEXT,moment INTEGER,body TEXT,PRIMARY KEY(owner,id));
        CREATE TABLE IF NOT EXISTS todo_tokens(
            id TEXT PRIMARY KEY, owner INTEGER NOT NULL, label TEXT NOT NULL,
            digest TEXT UNIQUE NOT NULL, scopes TEXT NOT NULL, created INTEGER NOT NULL,
            expires INTEGER NOT NULL, last_used INTEGER
        );
        CREATE TABLE IF NOT EXISTS todo_images(
            owner INTEGER NOT NULL,id TEXT NOT NULL,secret BLOB NOT NULL,created INTEGER NOT NULL,
            PRIMARY KEY(owner,id)
        );
        CREATE TABLE IF NOT EXISTS homes(owner INTEGER PRIMARY KEY,rev INTEGER,updated INTEGER,body TEXT,change TEXT);
        CREATE TABLE IF NOT EXISTS history(owner INTEGER,rev INTEGER,updated INTEGER,body TEXT,PRIMARY KEY(owner,rev));
        """)
        db.execute("INSERT OR IGNORE INTO registration VALUES(1,'invite',?)", (secrets.token_hex(6),))
        if owner is None:
            return
        uid, name = owner
        rows = db.execute("SELECT id,is_ban,user_type FROM users WHERE name=?", (name,)).fetchall()
        if len(rows) != 1 or tuple(rows[0]) != (uid, 0, 1):
            raise ValueError("Expected one matching active administrator")
        if db.execute("SELECT 1 FROM theme_owner WHERE account<>?", (uid,)).fetchone():
            raise ValueError("A different owner is already configured")
        db.execute("INSERT OR IGNORE INTO theme_owner VALUES(?,?)", (uid, json.dumps(sites or {})))
        db.execute("INSERT OR IGNORE INTO homes VALUES(?,1,?,?,NULL)",
                   (uid, int(time.time() * 1000), json.dumps(seed(links or []), ensure_ascii=False)))


def registration(db):
    return db.execute("SELECT mode,invite FROM registration WHERE id=1").fetchone()


def create_account(name, hashed_password, code):
    with closing(connect()) as db, db:
        db.execute("BEGIN IMMEDIATE")
        config = registration(db)
        if config["mode"] == "closed":
            return "暂时关闭注册，已有账号仍可登录。"
        if config["mode"] == "invite":
            if (
                not config["invite"]
                or not code.isascii()
                or not secrets.compare_digest(config["invite"], code)
            ):
                return "邀请码无效或已使用，请联系邀请人。"
        if db.execute("SELECT 1 FROM users WHERE name=?", (name,)).fetchone():
            return "用户名已被使用，请换一个或直接登录。"
        db.execute(
            "INSERT INTO users(name,pwd,is_ban,user_type) VALUES(?,?,0,0)",
            (name, hashed_password),
        )
        if config["mode"] == "invite":
            db.execute("UPDATE registration SET invite=NULL WHERE id=1")


def save_home(db, owner, base, raw, change):
    """Called only inside BEGIN IMMEDIATE after the caller checks the base revision."""
    now = int(time.time() * 1000)
    db.execute(
        "INSERT INTO history SELECT owner,rev,updated,body FROM homes WHERE owner=?",
        (owner,),
    )
    db.execute(
        "UPDATE homes SET rev=rev+1,updated=?,body=?,change=? WHERE owner=?",
        (now, raw, change, owner),
    )
    db.execute("DELETE FROM history WHERE owner=? AND rev<=?", (owner, base - 10))
    return now
