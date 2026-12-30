"""Private Markdown notes. All module and notebook writes share one quota lock."""
import hashlib
import io
import json
import re
import secrets
import time
from contextlib import closing
from urllib.parse import unquote

from flask import Blueprint, current_app, jsonify, request, send_file
from flask_login import current_user
from PIL import Image

from . import attachments, module_store as store

bp = Blueprint("notebook", __name__)
BASE = "/api/notes"
ID = re.compile(r"[A-Za-z0-9_-]{1,72}")
INLINE = {"JPEG": "image/jpeg", "PNG": "image/png", "WEBP": "image/webp", "GIF": "image/gif"}


@bp.errorhandler(413)
def too_large(error):
    return jsonify(error="上传超过大小限制，单个附件最多 16 MB"), 413


@bp.errorhandler(store.Problem)
def problem(error):
    return jsonify(error=str(error)), error.status


def _check(condition, message="请检查笔记内容", status=400):
    if not condition:
        raise store.Problem(message, status)


def _payload():
    data = request.get_json(silent=True)
    _check(isinstance(data, dict), "需要 JSON 对象")
    return data


def _id(value):
    _check(isinstance(value, str) and ID.fullmatch(value), "无效的标识")
    return value


def _name(value):
    _check(isinstance(value, str) and 0 < len(value) <= 255 and value.strip()
           and value.strip() not in (".", "..") and not re.search(r"[\\/\x00-\x1f\x7f]", value),
           "名称包含无效字符或超过 255 字")
    store.pack(value)
    return value


def _folders(path):
    _check(isinstance(path, str) and len(path) <= 512, "请检查文件夹路径")
    if not path:
        return []
    parts = [_name(name) for name in path.split("/")]
    _check(len(parts) <= 32, "文件夹层数请控制在 32 层内")
    return ["/".join(parts[:i+1]) for i in range(len(parts))]


def _mkdir(c, owner, path):
    c.executemany("INSERT OR IGNORE INTO note_folders(owner,path) VALUES(?,?)",
                  ((owner, name) for name in _folders(path)))


def _note(row):
    return dict(row) | dict(star=bool(row["star"]), meta=json.loads(row["meta"]),
                            attachments=json.loads(row["attachments"]))


NOTE_COLUMNS = "id,rev,body,title,folder,star,created,updated,deleted,meta,attachments"
FILE_QUERY = """SELECT id,name,mime,size FROM note_files
                JOIN note_blobs USING(owner,digest) WHERE owner=?"""


def snapshot(owner):
    with store.db() as c:
        c.execute("BEGIN")
        used, mb = store.usage(c, owner)
        notes = [_note(row) for row in c.execute(f"""SELECT {NOTE_COLUMNS} FROM notes
                 WHERE owner=? ORDER BY created DESC,id DESC""", (owner,))]
        folders = [r[0] for r in c.execute("SELECT path FROM note_folders WHERE owner=? ORDER BY path", (owner,))]
        files = [dict(row) for row in c.execute(FILE_QUERY, (owner,))]
    return dict(notes=notes, folders=folders, files=files, used=used, mb=mb)


@bp.get(BASE)
def index():
    return jsonify(snapshot(current_user.key))


def _write(c, owner, key, data, *, importing=False):
    _id(key)
    now = int(time.time())
    fields = dict(title="", folder="", body="", star=False, attachments=[], meta={})
    row = c.execute(f"SELECT {NOTE_COLUMNS} FROM notes WHERE owner=? AND id=?", (owner, key)).fetchone()
    rev = row["rev"] if row else 0
    if row:
        fields.update(_note(row))
    if not importing:
        _check(type(data.get("rev")) is int and data["rev"] == rev, "笔记已更新，请保留草稿并刷新", 409)
    fields.update(data)
    created = fields.get("created", now) if importing else (row["created"] if row else now)
    updated = fields.get("updated", created) if importing else now
    _check(all(type(v) is int and -62135596800 <= v < 253402300800 for v in (created, updated)))
    deleted = row["deleted"] if row else 0
    if "deleted" in data and not importing:
        _check(type(data["deleted"]) is bool)
        deleted = (deleted or now) if data["deleted"] else 0
    if fields["title"] != "":
        _name(fields["title"])
    body, refs = fields["body"], fields["attachments"]
    _check(isinstance(body, str) and "\0" not in body and isinstance(refs, list) and len(refs) <= 4096)
    _check(importing or body.strip() or refs or (row and not row["body"].strip()), "请输入内容或添加附件")
    _check(type(fields["star"]) is bool and isinstance(fields["meta"], dict))
    meta = store.pack(fields["meta"])
    try:
        body_size = len(body.encode())
    except UnicodeError:
        raise store.Problem("正文含无效字符") from None
    _check(len(meta) <= store.MB and body_size <= 4 * store.MB,
           "笔记正文最多 4 MB，元数据最多 1 MB", 413)
    refs = list(dict.fromkeys(_id(fid) for fid in refs))
    for fid in refs:
        _check(c.execute("SELECT 1 FROM note_files WHERE owner=? AND id=?", (owner, fid)).fetchone(),
               "附件不存在或无法访问", 422)
    _mkdir(c, owner, fields["folder"])
    c.execute("""INSERT INTO notes(owner,id,rev,body,title,folder,star,created,updated,deleted,meta,attachments)
                 VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
                 ON CONFLICT(owner,id) DO UPDATE SET rev=excluded.rev,body=excluded.body,
                 title=excluded.title,folder=excluded.folder,star=excluded.star,
                 updated=excluded.updated,deleted=excluded.deleted,meta=excluded.meta,
                 attachments=excluded.attachments""",
              (owner, key, rev + 1, body, fields["title"], fields["folder"], fields["star"],
               created, updated, deleted, meta, store.pack(refs)))
    return _note(c.execute(f"SELECT {NOTE_COLUMNS} FROM notes WHERE owner=? AND id=?", (owner, key)).fetchone())


@bp.route(BASE + "/<key>", methods=["PUT", "PATCH", "DELETE"])
def note(key):
    data = _payload()
    owner = current_user.key
    with store.db(True, owner) as c:
        if request.method != "PUT":
            row = c.execute("SELECT rev,deleted FROM notes WHERE owner=? AND id=?", (owner, _id(key))).fetchone()
            _check(row, "笔记不存在", 404)
            if request.method == "DELETE":
                _check(type(data.get("rev")) is int and row["rev"] == data["rev"] and row["deleted"],
                       "仅可永久删除回收站内未被更改的笔记", 409)
                c.execute("DELETE FROM notes WHERE owner=? AND id=?", (owner, key))
                return "", 204
        saved = _write(c, owner, key, data)
    return jsonify(saved)


@bp.post(BASE + "/folders")
def change_folder():
    data = _payload()
    owner = current_user.key
    path = data.get("path")
    _check(_folders(path), "请选择文件夹")
    with store.db(True, owner) as c:
        paths = {r[0] for r in c.execute("SELECT path FROM note_folders WHERE owner=?", (owner,))}
        if "to" not in data:
            _check(path not in paths, "已有同名文件夹", 409)
            _mkdir(c, owner, path)
        else:
            _check(path in paths, "文件夹不存在", 404)
            to = data["to"]
            _folders(to)
            _check(to not in paths and not to.startswith(path+"/"), "不能移入已有文件夹或自身子目录", 409)
            # Dissolving a folder moves its contents to its parent, retaining subfolders.
            target = to or path.rpartition("/")[0]
            moved = {src: (target + src[len(path):]).lstrip("/") for src in paths
                     if src == path or src.startswith(path+"/")}
            _check(not (set(moved.values()) - {target}) & (paths - moved.keys()), "有重名子文件夹", 409)
            for src, dest in sorted(moved.items(), key=lambda pair: len(pair[0])):
                c.execute("""UPDATE notes SET folder=?,rev=rev+1,updated=?
                             WHERE owner=? AND folder=?""", (dest, int(time.time()), owner, src))
                c.execute("DELETE FROM note_folders WHERE owner=? AND path=?", (owner, src))
            for dest in moved.values():
                _mkdir(c, owner, dest)
    return "", 204


def _image(raw):
    # Only validated raster formats may display inline. Other files are downloads.
    try:
        with Image.open(io.BytesIO(raw), formats=tuple(INLINE)) as image:
            if image.width * image.height > 24000000:
                return None, False
            mime, animated = INLINE[image.format], getattr(image, "is_animated", False)
            image.verify()
            return mime, not animated and mime != "image/gif"
    except (OSError, Image.DecompressionBombError, ValueError, SyntaxError, OverflowError, RuntimeError):
        return None, False


def _file(key, name, raw, mime="", compress=False):
    _check(isinstance(raw, bytes) and len(raw) <= 64 * store.MB, "附件过大", 413)
    _id(key)
    _name(name)
    media, convertible = _image(raw)
    if compress and convertible:
        try:
            converted = attachments._convert(raw)
            if len(converted) < len(raw):
                media, raw = "image/webp", converted
                name = (name.rpartition(".")[0] or name)[:250] + ".webp"
        except (OSError, ValueError, SyntaxError, OverflowError):
            pass
    if (not isinstance(mime, str) or mime.startswith("image/")
            or not re.fullmatch(r"[a-z0-9_.+-]{1,32}/[a-zA-Z0-9_.+-]{1,128}", mime)):
        mime = "application/octet-stream"
    return dict(id=key, name=name, mime=media or mime, size=len(raw),
                digest=hashlib.sha256(raw).hexdigest(), data=raw)


def _storage():
    provider = current_app.config.get("NOTE_COS_PROVIDER")
    return provider() if provider else attachments._storage()


def _upload(path, raw):
    try:
        nonce = secrets.token_bytes(12)
        data = nonce + store.cipher().encrypt(nonce, raw, path.encode())
        client, bucket = _storage()
        client.put_object(Bucket=bucket, Key=path, Body=data,
                          ContentType="application/octet-stream", CacheControl="no-store")
    except Exception as exc:
        current_app.logger.warning("Note attachment upload failed: %s", type(exc).__name__)
        raise store.Problem("对象存储上传失败，请稍后重试", 502) from None


def _cleanup(owner, paths=()):
    # Random keys are never reused. Failed deletions remain queued for the next file operation.
    with store.db(True) as c:
        c.executemany("UPDATE note_cleanup SET after_time=0 WHERE owner=? AND object_key=?",
                      ((owner, key) for key in paths))
        keys = [r[0] for r in c.execute("""SELECT object_key FROM note_cleanup
                          WHERE owner=? AND after_time<=? ORDER BY after_time""", (owner, int(time.time())))]
    for key in keys:
        try:
            client, bucket = _storage()
            client.delete_object(Bucket=bucket, Key=key)
        except Exception as exc:
            current_app.logger.warning("Note attachment cleanup deferred: %s", type(exc).__name__)
            break
        with store.db(True) as c:
            c.execute("DELETE FROM note_cleanup WHERE owner=? AND object_key=?", (owner, key))


def _store(owner, notes, files, preview=False, upload_only=False):
    """Preflight the full batch, upload without a SQLite lock, recheck and commit atomically."""
    pending = {}

    def apply(c, dry):
        known = {r[0] for r in c.execute("SELECT id FROM notes WHERE owner=?", (owner,))} if notes else set()
        batch = []
        needed = set()
        for note in notes:
            key = _id(note.get("id"))
            if key not in known:
                known.add(key)
                batch.append(note)
                needed.update(_id(fid) for fid in note.get("attachments", []))
        uploaded = 0
        for f in files:
            fid, digest = f["id"], f["digest"]
            if upload_only:
                same = c.execute(FILE_QUERY+" AND digest=? AND name=?", (owner, digest, f["name"])).fetchone()
                if same:
                    return dict(same)
            elif fid not in needed:
                continue
            existing = c.execute("SELECT digest FROM note_files WHERE owner=? AND id=?", (owner, fid)).fetchone()
            if existing:
                _check(existing[0] == digest, "附件标识与已有文件冲突", 409)
                continue
            blob = c.execute("SELECT 1 FROM note_blobs WHERE owner=? AND digest=?", (owner, digest)).fetchone()
            if not blob:
                if dry:
                    pending[digest] = (f"zhixu/notes/{owner}/{secrets.token_hex(24)}.bin", f["data"])
                _check(digest in pending, "附件状态有变化，请重新导入", 409)
                path = pending[digest][0]
                if not dry:
                    removed = c.execute("DELETE FROM note_cleanup WHERE owner=? AND object_key=? AND after_time>?",
                                        (owner, path, int(time.time())))
                    _check(removed.rowcount == 1, "导入已超时", 409)
                c.execute("INSERT INTO note_blobs VALUES(?,?,?,?)", (owner, digest, path, f["size"]))
            c.execute("INSERT INTO note_files VALUES(?,?,?,?,?)", (owner, fid, digest, f["name"], f["mime"]))
            uploaded += 1
        for note in batch:
            _write(c, owner, note["id"], note, importing=True)
        if upload_only:
            return dict(c.execute(FILE_QUERY+" AND id=?", (owner, files[0]["id"])).fetchone())
        used, mb = store.usage(c, owner)
        return dict(created=len(batch), skipped=len(notes)-len(batch), uploaded=uploaded, used=used, mb=mb)

    with store.db(True) as c:
        old, mb = store.usage(c, owner)
        c.execute("SAVEPOINT staging")
        result = apply(c, True)
        _check(store.usage(c, owner)[0] <= max(old, mb * store.MB), "共享空间不足，请清理或联系管理员扩容", 413)
        if preview or pending:
            c.execute("ROLLBACK TO staging")
        c.execute("RELEASE staging")
        if preview or not pending:
            return result
        # Also collect staged objects if the request is interrupted before commit.
        c.executemany("INSERT INTO note_cleanup VALUES(?,?,?)",
                      ((owner, path, int(time.time()) + 3600) for path, _ in pending.values()))
    try:
        for path, raw in pending.values():
            _upload(path, raw)
        with store.db(True, owner) as c:
            return apply(c, False)
    finally:
        _cleanup(owner, [path for path, _ in pending.values()])


def import_notes(owner, notes, files, preview=False):
    prepared = [_file(f["id"], f["name"], f["data"], f.get("mime")) for f in files]
    return _store(owner, notes, prepared, preview)


@bp.post(BASE + "/files")
def upload_file():
    request.max_content_length = 16 * store.MB
    try:
        name = unquote(request.headers.get("X-Filename", "附件"), errors="strict")
    except UnicodeError:
        raise store.Problem("附件名称无效") from None
    raw = request.get_data(cache=False)
    _check(raw, "没有收到文件")
    prepared = _file(secrets.token_hex(16), name, raw, request.mimetype, request.args.get("original") != "1")
    return jsonify(_store(current_user.key, [], [prepared], upload_only=True)), 201


def read_file(owner, fid):
    with store.db() as c:
        row = c.execute("""SELECT id,name,mime,size,object_key FROM note_files
                           JOIN note_blobs USING(owner,digest) WHERE owner=? AND id=?""",
                        (owner, _id(fid))).fetchone()
        _check(row, "附件不存在", 404)
    path = row["object_key"]
    try:
        client, bucket = _storage()
        stream = client.get_object(Bucket=bucket, Key=path)["Body"].get_raw_stream()
        with closing(stream):
            data = stream.read(row["size"] + 29)
        raw = store.cipher().decrypt(data[:12], data[12:], path.encode())
    except Exception as exc:
        current_app.logger.warning("Note attachment unavailable: %s", type(exc).__name__)
        raise store.Problem("暂时无法读取附件", 502) from None
    return dict(id=row["id"], name=row["name"], mime=row["mime"], size=row["size"], data=raw)


@bp.get("/home/notes/files/<fid>")
def attachment(fid):
    _check(current_user.is_authenticated, "请先登录", 401)
    _check(request.headers.get("Sec-Fetch-Site") not in ("cross-site", "same-site"), "附件不可用", 404)
    file = read_file(current_user.key, fid)
    inline = file["mime"] in INLINE.values() and request.args.get("download") != "1"
    response = send_file(io.BytesIO(file["data"]), download_name=file["name"],
                         mimetype=file["mime"] if inline else "application/octet-stream",
                         as_attachment=not inline, conditional=False)
    response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    response.headers["Content-Security-Policy"] = "default-src 'none'; sandbox"
    return response


@bp.delete(BASE + "/files/<fid>")
def delete_file(fid):
    owner = current_user.key
    with store.db(True, owner) as c:
        row = c.execute("""SELECT digest,object_key FROM note_files JOIN note_blobs USING(owner,digest)
                           WHERE owner=? AND id=?""", (owner, _id(fid))).fetchone()
        _check(row, "附件不存在", 404)
        refs = c.execute("SELECT attachments FROM notes WHERE owner=?", (owner,))
        _check(not any(fid in json.loads(r[0]) for r in refs), "此附件仍被笔记或回收站引用", 409)
        c.execute("DELETE FROM note_files WHERE owner=? AND id=?", (owner, fid))
        if not c.execute("SELECT 1 FROM note_files WHERE owner=? AND digest=?", (owner, row["digest"])).fetchone():
            c.execute("INSERT INTO note_cleanup VALUES(?,?,0)", (owner, row["object_key"]))
            c.execute("DELETE FROM note_blobs WHERE owner=? AND digest=?", (owner, row["digest"]))
    _cleanup(owner)
    return "", 204
