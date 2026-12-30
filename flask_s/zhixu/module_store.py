"""Private module database. Quotas cover persisted user payloads, not SQLite pages."""
from contextlib import closing, contextmanager
from pathlib import Path
import json
import os
import sqlite3
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from entities.ysqlite import YSqlite1

MB = 1024 * 1024
DEFAULT_MB = 50


class Problem(Exception):
    def __init__(self, message, status=400):
        self.status = status
        super().__init__(message)


def directory():
    return Path(YSqlite1().db_path).resolve().parent / ".zx-modules"


def install():
    root = directory()
    root.mkdir(mode=0o700, exist_ok=True)
    key = root / "master.key"
    if not key.exists():
        if (root / "modules.db").exists():
            raise RuntimeError("Restore the original module key before opening this database")
        with key.open("xb") as f:
            os.fchmod(f.fileno(), 0o600)
            f.write(AESGCM.generate_key(bit_length=256))
    with db() as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS checks(owner INTEGER, moment INTEGER);
        CREATE TABLE IF NOT EXISTS limits(owner INTEGER PRIMARY KEY, mb INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS modules(
          id TEXT PRIMARY KEY, owner INTEGER NOT NULL, title TEXT NOT NULL,
          provider TEXT NOT NULL, secret BLOB, html TEXT NOT NULL, height INTEGER NOT NULL,
          pinned INTEGER NOT NULL, rev INTEGER NOT NULL DEFAULT 1,
          attempted INTEGER DEFAULT 0, error TEXT, paused INTEGER DEFAULT 0,
          bytes INTEGER GENERATED ALWAYS AS (128+length(CAST(title AS BLOB))+
             length(provider)+ifnull(length(secret),0)+length(CAST(html AS BLOB))) STORED
        );
        CREATE INDEX IF NOT EXISTS by_owner ON modules(owner);
        CREATE TABLE IF NOT EXISTS records(
          module TEXT REFERENCES modules(id) ON DELETE CASCADE,
          kind TEXT NOT NULL, name TEXT NOT NULL, data BLOB NOT NULL,
          PRIMARY KEY(module,kind,name)
        );
        CREATE TABLE IF NOT EXISTS note_folders(
          owner INTEGER NOT NULL, path TEXT NOT NULL, PRIMARY KEY(owner,path)
        );
        CREATE TABLE IF NOT EXISTS notes(
          owner INTEGER NOT NULL, id TEXT NOT NULL, rev INTEGER NOT NULL,
          title TEXT NOT NULL, body TEXT NOT NULL, folder TEXT NOT NULL,
          created INTEGER NOT NULL, updated INTEGER NOT NULL, deleted INTEGER NOT NULL,
          star INTEGER NOT NULL, meta BLOB NOT NULL, attachments BLOB NOT NULL,
          bytes INTEGER GENERATED ALWAYS AS (128+length(CAST(body AS BLOB))+
             length(CAST(title AS BLOB))+length(CAST(folder AS BLOB))+
             length(meta)+length(attachments)) STORED,
          PRIMARY KEY(owner,id)
        );
        CREATE INDEX IF NOT EXISTS note_order ON notes(owner,created DESC,id DESC);
        CREATE TABLE IF NOT EXISTS note_blobs(
          owner INTEGER NOT NULL, digest TEXT NOT NULL, object_key TEXT NOT NULL,
          size INTEGER NOT NULL, PRIMARY KEY(owner,digest)
        );
        CREATE TABLE IF NOT EXISTS note_files(
          owner INTEGER NOT NULL, id TEXT NOT NULL, digest TEXT NOT NULL,
          name TEXT NOT NULL, mime TEXT NOT NULL, PRIMARY KEY(owner,id),
          FOREIGN KEY(owner,digest) REFERENCES note_blobs(owner,digest)
        );
        CREATE INDEX IF NOT EXISTS note_by_digest ON note_files(owner,digest);
        CREATE TABLE IF NOT EXISTS note_cleanup(
          owner INTEGER NOT NULL, object_key TEXT NOT NULL PRIMARY KEY, after_time INTEGER NOT NULL
        );
        """)


@contextmanager
def db(write=False, owner=None):
    with closing(sqlite3.connect(directory() / "modules.db", timeout=6)) as c, c:
        c.row_factory = sqlite3.Row
        c.execute("PRAGMA foreign_keys=ON")
        if write:
            c.execute("BEGIN IMMEDIATE")
        if owner is not None:
            old, mb = usage(c, owner)
        yield c
        if owner is not None and usage(c, owner)[0] > max(old, mb * MB):
            raise Problem("共享空间不足，请清理数据或联系管理员扩容", 413)


def usage(c, owner):
    row = c.execute("SELECT mb FROM limits WHERE owner=?", (owner,)).fetchone()
    size = c.execute("""SELECT coalesce(sum(bytes),0) FROM modules WHERE owner=?""",
                     (owner,)).fetchone()[0]
    size += c.execute("""SELECT coalesce(sum(48+length(data)+length(CAST(name AS BLOB))),0)
                         FROM modules JOIN records ON id=module WHERE owner=?""",
                      (owner,)).fetchone()[0]
    size += c.execute("""SELECT
          (SELECT coalesce(sum(bytes),0) FROM notes WHERE owner=?1) +
          (SELECT coalesce(sum(48+length(CAST(path AS BLOB))),0) FROM note_folders WHERE owner=?1) +
          (SELECT coalesce(sum(96+length(CAST(name AS BLOB))),0) FROM note_files WHERE owner=?1) +
          (SELECT coalesce(sum(size),0) FROM note_blobs WHERE owner=?1)
        """, (owner,)).fetchone()[0]
    return size, row[0] if row else DEFAULT_MB


def owned(c, owner, mid):
    row = c.execute("SELECT * FROM modules WHERE id=? AND owner=?", (mid, owner)).fetchone()
    if not row:
        raise Problem("模块不存在", 404)
    return row


def pack(value):
    try:
        return json.dumps(value, ensure_ascii=False, separators=(",", ":"), allow_nan=False).encode()
    except (ValueError, RecursionError):
        raise Problem("需要有效的 JSON 数据") from None


def put(c, mid, kind, name, value):
    data = pack(value)
    if len(data) > MB:
        raise Problem("单条记录最多 1 MB", 413)
    c.execute("INSERT OR REPLACE INTO records VALUES(?,?,?,?)", (mid, kind, name, data))


def cipher():
    return AESGCM((directory() / "master.key").read_bytes())


def seal(owner, mid, provider, url, key):
    nonce = os.urandom(12)
    return nonce + cipher().encrypt(nonce, key.encode(), pack([owner, mid, provider, url]))


def reveal(row, url):
    blob = row["secret"]
    return cipher().decrypt(blob[:12], blob[12:], pack([row["owner"], row["id"], row["provider"], url])).decode()
