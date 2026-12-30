"""In-memory Markdown vaults and Memos Export 1.x, with no external URL fetching.

Format: https://github.com/usememos/memos/blob/main/docs/design/memos-export-format.md
"""
import hashlib
import io
import json
import mimetypes
import posixpath
import re
import stat
import struct
import time
import zipfile
import zlib
from datetime import datetime, timezone, timedelta
from urllib.parse import quote, unquote, urlsplit

MB = 1024 * 1024
MAX_ARCHIVE = 64 * MB
MAX_ENTRIES = 16000
MAX_BODY = 4 * MB
CST = timezone(timedelta(hours=8))
UID = re.compile(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,34}[a-zA-Z0-9])?")
LOCAL_ID = re.compile(r"[A-Za-z0-9_-]{1,72}")
MIME = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9!#$&^_.+-]{0,126}/[a-zA-Z0-9][a-zA-Z0-9!#$&^_.+-]{0,126}")
ASSET = "/home/notes/files/"
NOTE = "#note-"
EXTENSIONS = (".md", ".markdown", ".txt")
MODES = ("memos", "markdown", "obsidian")


class Invalid(ValueError):
    pass


def _check(condition, message="迁移包结构不正确，请检查文件"):
    if not condition:
        raise Invalid(message)


def _digest(data):
    return hashlib.sha256(data).hexdigest()


def _id(text):
    return _digest(text.encode())[:32]


def _uid(value):
    _check(isinstance(value, str) and UID.fullmatch(value), "Memos 标识无效")
    return value


def _local_id(value):
    _check(isinstance(value, str) and LOCAL_ID.fullmatch(value), "笔记或附件标识无效")
    return value


def _mime(value):
    return value if MIME.fullmatch(value or "") else "application/octet-stream"


def _date(seconds):
    return datetime.fromtimestamp(seconds, timezone.utc).isoformat(timespec="seconds")[:-6] + "Z"


def _time(value):
    _check(re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z", value), "Memos 时间格式无效")
    return int(datetime.fromisoformat(value[:-1] + "+00:00").timestamp())


def _safe(path):
    _check(0 < len(path) <= 1024 and not re.search(r"[\\:\x00-\x1f]", path)
           and not any(p in ("", ".", "..") for p in path.removesuffix("/").split("/")),
           "压缩包包含不安全的路径")
    return path


def _json(raw):
    _check(len(raw) <= 4 * MB, "迁移包元数据过大")
    value = json.loads(raw.decode("utf-8"))
    _check(isinstance(value, dict))
    # JSON escapes can still encode lone surrogates or non-finite numbers.
    _encode(value)
    return value


def _encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode()


def _body(raw, *, memos=False):
    _check(len(raw) <= MAX_BODY, "单条笔记不能超过 4 MB")
    _check(b"\0" not in raw, "笔记含有二进制内容")
    return raw.decode("utf-8" if memos else "utf-8-sig")


def _entries(raw):
    data, times, total = {}, {}, 0
    # Bound central-directory allocations before ZipFile materializes a ZipInfo per entry.
    _check(raw.count(b"PK\x01\x02") <= MAX_ENTRIES, "压缩包条目过多，请分批导入")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        _check(len(z.filelist) <= MAX_ENTRIES, "压缩包条目过多，请分批导入")
        for entry in z.infolist():
            path = _safe(entry.orig_filename)
            _check(not stat.S_ISLNK(entry.external_attr >> 16), "不支持符号链接")
            _check(not entry.flag_bits & 1 and entry.compress_type in (0, 8),
                   "只支持未加密的标准 ZIP")
            if entry.is_dir():
                continue
            _check(path not in data, "压缩包包含同名文件")
            total += entry.file_size
            _check(total <= MAX_ARCHIVE, "解压后不能超过 64 MB")
            with z.open(entry) as source:
                data[path] = source.read(entry.file_size + 1)
            _check(len(data[path]) == entry.file_size)
            try:
                times[path] = int(datetime(*entry.date_time, tzinfo=CST).timestamp())
            except ValueError:
                times[path] = int(time.time())
    return data, times


def parse(raw: bytes, filename: str, mode="auto"):
    """Return (notes, files, warnings). IDs are stable across repeated imports."""
    _check(mode in (*MODES, "auto"), "不支持此导入格式")
    _check(len(raw) <= MAX_ARCHIVE, "导入文件不能超过 64 MB")
    try:
        if filename.lower().endswith(EXTENSIONS) and mode != "memos":
            path = _name(posixpath.basename(filename))
            data, times = {path: raw}, {path: int(time.time())}
        else:
            data, times = _entries(raw)
        if mode == "memos" or "manifest.json" in data and any(p.startswith("memos/") for p in data):
            result = _read_memos(data)
        else:
            _check(not any(re.fullmatch(r"memos/[^/]+\.json", k) for k in data), "缺少 Memos 清单文件")
            result = _read_vault(data, times)
        notes, files, warnings = result
        _check(notes, "没有可导入的笔记")
        for group in (notes, files):
            ids = {r["id"] for r in group}
            _check(len(ids) == len(group) and all(LOCAL_ID.fullmatch(v) for v in ids), "文件标识重复或无效")
        return notes, files, warnings
    except Invalid:
        raise
    except UnicodeError:
        raise Invalid("请将笔记保存为 UTF-8 编码") from None
    except (zipfile.BadZipFile, zlib.error, NotImplementedError, EOFError, OSError, RuntimeError,
            struct.error, ValueError, TypeError, AttributeError, LookupError, OverflowError):
        raise Invalid("文件损坏、缺少必要内容或格式不支持") from None


def _read_memos(data):
    manifest = _json(data["manifest.json"])
    _check(manifest["format"] in ("memos-export", "memos-archive")
           and re.fullmatch(r"1\.\d+", manifest["formatVersion"]), "仅支持 Memos Export 1.x")
    _check(manifest["scope"]["kind"] == "USER", "仅支持 Memos 个人迁移包")
    _time(manifest["exportTime"])
    username = manifest["scope"]["user"]["username"]
    _check(isinstance(username, str) and username)
    notes, files, contents, attachments, warnings = [], [], set(), set(), set()
    for path, raw in data.items():
        if not re.fullmatch(r"memos/[^/]+\.json", path):
            continue
        record = _json(raw)
        mid = _uid(record["uid"])
        content = record["contentPath"]
        _check(path == f"memos/{mid}.json" and content not in contents and content.startswith("memos/")
               and content.endswith(".md"), "Memos 正文标识不匹配")
        contents.add(content)
        _check(isinstance(record.get("attachments", []), list) and isinstance(record.get("relations", []), list))
        _check(isinstance(record["pinned"], bool) and record["creator"] == username)
        _check(isinstance(record.get("zhixuFolder", ""), str) and isinstance(record.get("zhixuTitle", ""), str))
        meta = {k: record[k] for k in ("state", "visibility", "space", "location", "parent") if k in record}
        if meta.get("state") not in ("NORMAL", "ARCHIVED"):
            meta["state"] = "NORMAL"
            warnings.add("未知状态已作为普通笔记处理")
        if meta.get("visibility") not in ("PRIVATE", "PUBLIC", "PROTECTED", "SPACE"):
            meta["visibility"] = "PRIVATE"
            warnings.add("未知可见性已按私有处理")
        if meta.get("visibility") != "PRIVATE":
            warnings.add("所有笔记按个人私有内容导入")
        if "location" in meta:
            loc = meta["location"]
            _check(isinstance(loc, dict) and isinstance(loc.get("placeholder", ""), str))
            for coordinate, limit in (("latitude", 90), ("longitude", 180)):
                v = loc.get(coordinate, 0)
                _check(type(v) in (int, float) and -limit <= v <= limit, "Memos 经纬度无效")
        if "parent" in meta:
            _uid(meta["parent"])
        for rel in record.get("relations", []):
            if rel["type"] == "REFERENCE":
                meta.setdefault("relations", []).append(dict(type="REFERENCE", memo=_uid(rel["memo"])))
            else:
                warnings.add("已略过无法识别的 Memos 关系")
        ids = []
        for a in record.get("attachments", []):
            aid = _uid(a["uid"])
            _check(aid not in attachments, "Memos 附件标识重复")
            attachments.add(aid)
            _check(type(a["size"]) is int and a["size"] >= 0 and isinstance(a["filename"], str)
                   and a["filename"] and MIME.fullmatch(a["type"]), "附件信息有误")
            _time(a["createTime"])
            if "externalLink" in a:
                url = urlsplit(a["externalLink"])
                _check("path" not in a and url.scheme in ("http", "https") and url.netloc,
                       "不支持的外部附件链接")
                meta.setdefault("externalAttachments", []).append(a)
                warnings.add("外部附件仅保留链接，不下载远端文件")
                continue
            _check(a["path"].startswith(f"attachments/{aid}/") and a["path"].count("/") == 2)
            blob = data[a["path"]]
            _check(len(blob) == a["size"] and _digest(blob) == a["sha256"], "Memos 附件校验失败")
            ids.append(aid)
            files.append(dict(id=aid, name=_name(a["filename"]), data=blob, mime=_mime(a["type"])))
        notes.append(dict(id=mid, body=_body(data[content], memos=True), folder=record.get("zhixuFolder", ""),
                          title=record.get("zhixuTitle", ""), created=_time(record["createTime"]),
                          updated=_time(record["updateTime"]), star=record["pinned"],
                          attachments=ids, meta={"memos": meta}))
    _check(all(p in contents for p in data if p.startswith("memos/") and p.endswith(".md")),
           "Memos 迁移包内有缺失元数据的正文")
    counts = manifest.get("counts", {})
    if counts.get("memos", len(notes)) != len(notes) or counts.get("attachments", len(files)) != len(files):
        warnings.add("Memos 清单计数与实际内容不同，请核对预览")
    return notes, files, sorted(warnings)


def _name(value):
    value = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "-", value).strip(" .")
    return value.encode()[:226].decode("utf-8", errors="ignore") or "untitled"


def _write_memos(notes, files, now):
    ids = {n["id"]: n["id"] if UID.fullmatch(n["id"]) else _id(n["id"]) for n in notes}
    _check(len(set(ids.values())) == len(notes), "Memos 笔记标识冲突")
    output = {"manifest.json": b""}
    used = set()
    aliases = {}
    for n in notes:
        title = n["title"] or n["body"].lstrip().split("\n", 1)[0].lstrip("# ")[:54]
        for alias in {title, posixpath.join(n["folder"], title)} - {""}:
            aliases[alias] = n["id"] if alias not in aliases else None
    written = 0
    for n in notes:
        mid = ids[n["id"]]
        meta = n.get("meta", {}).get("memos", {})
        record = dict(uid=mid, creator="zhixu", createTime=_date(n["created"]), updateTime=_date(n["updated"]),
                      state="ARCHIVED" if meta.get("state") == "ARCHIVED" else "NORMAL",
                      visibility="PRIVATE", pinned=bool(n.get("star")), contentPath=f"memos/{mid}.md",
                      zhixuFolder=n["folder"], zhixuTitle=n["title"])
        if "location" in meta:
            record["location"] = meta["location"]
        if meta.get("parent") in ids:
            record["parent"] = ids[meta["parent"]]
        refs = [rel["memo"] for rel in meta.get("relations", []) if rel["type"] == "REFERENCE"]
        refs.extend(re.findall(r"\]\(#note-([a-zA-Z0-9_-]+)\)", n["body"]))
        refs.extend(aliases.get(alias) for alias in re.findall(r"\[\[([^\[\]\n|]{1,512})(?:\|[^\[\]\n]{0,512})?\]\]", n["body"]))
        record["relations"] = [dict(type="REFERENCE", memo=ids[r]) for r in dict.fromkeys(refs)
                               if r in ids and r != n["id"]]
        record["attachments"] = []
        for fid in dict.fromkeys(n["attachments"]):
            _check(fid in files, "缺少笔记附件")
            f = files[fid]
            aid = fid if UID.fullmatch(fid) and fid not in used else _id(mid + ":" + fid)
            _check(aid not in used, "附件标识重复")
            used.add(aid)
            path = f"attachments/{aid}/" + _name(f["name"])
            blob = f["data"]
            written += len(blob)
            _check(written <= MAX_ARCHIVE, "导出内容过大，请分批导出")
            output[path] = blob
            record["attachments"].append(dict(uid=aid, filename=f["name"], type=_mime(f["mime"]),
                                              size=len(blob), path=path, sha256=_digest(blob),
                                              createTime=record["createTime"]))
        record["attachments"].extend(meta.get("externalAttachments", []))
        output[f"memos/{mid}.json"] = _encode(record)
        output[record["contentPath"]] = n["body"].encode()
    output["manifest.json"] = _encode(dict(
        format="memos-export", formatVersion="1.0", generator=dict(name="zhixu", version="1"),
        exportTime=_date(now), scope=dict(kind="USER", user=dict(username="zhixu")),
        counts=dict(memos=len(notes), attachments=len(used))))
    return output


# Rewrite only links, leaving fenced examples and inline code unchanged.
LINK = re.compile(r"\[\[([^\[\]\n]{1,1024})\]\]|\[([^\[\]\n]{0,512})\]\(([^()\n]{1,2048})\)")


def _links(text, transform):
    growth = 0

    def replace(match):
        nonlocal growth
        wiki, label, dest = match.groups()
        if wiki:
            dest, pipe, label = wiki.partition("|")
            if not pipe:
                label = posixpath.basename(dest)
        result = transform(dest, label) or match[0]
        growth += max(0, len(result) - len(match[0]))
        _check(growth <= MAX_BODY, "笔记链接展开后过长")
        return result

    if "[" not in text:
        return text
    lines, fence = [], ""
    for line in io.StringIO(text):
        if line.lstrip().startswith(("~~~", "```")):
            marker = line.lstrip()[:3]
            fence = "" if marker == fence else fence or marker
        elif not fence and "[" in line:
            pieces = line.split("`")
            for i in range(0, len(pieces), 2):
                pieces[i] = LINK.sub(replace, pieces[i])
            line = "`".join(pieces)
        lines.append(line)
    return "".join(lines)


def _read_vault(data, times):
    index = _json(data[".zhixu-index.json"]) if ".zhixu-index.json" in data else {}
    paths = [p for p in data if not any(d.startswith(".") or d == "__MACOSX" for d in p.split("/"))]
    saved = index.get("notes", {})
    assets = index.get("assets", {})
    notes, files, ids, names, warnings = [], {}, {}, {}, set()
    for path in paths:
        stem = posixpath.splitext(path)[0]
        if path.lower().endswith(EXTENSIONS) and path not in assets:
            ids[path] = _local_id(saved.get(path, {}).get("id") or _id("md:" + path + ":" + _digest(data[path])))
            for alias in {stem, posixpath.basename(stem)}:
                names[alias] = path if alias not in names else None
        name = posixpath.basename(path)
        names[name] = path if name not in names else None

    def asset(path):
        if path not in files:
            hint = assets.get(path, {})
            name = posixpath.basename(path)
            fid = _local_id(hint.get("id") or _id("file:" + path + ":" + _digest(data[path])))
            files[path] = dict(id=fid,
                               name=hint.get("name", name), data=data[path],
                               mime=_mime(hint.get("mime") or mimetypes.guess_type(name)[0]))
        return files[path]["id"]

    available = set(paths)
    total = 0
    for path, mid in ids.items():
        info = saved.get(path, {})
        parent, filename = posixpath.split(path)
        refs = {}

        def convert(dest, label):
            if not dest or dest.startswith(("#", "/")) or ":" in dest:
                return
            target = unquote(dest.strip("<>"))
            rel = posixpath.normpath(posixpath.join(parent, target))
            linked = next((s for s in (rel, rel + ".md", target, names.get(target)) if s in available), None)
            if linked in ids:
                return f"[{label}]({NOTE}{ids[linked]})"
            if linked:
                fid = asset(linked)
                refs[fid] = None
                return f"[{label}]({ASSET}{fid})"
            if target.lower().endswith(EXTENSIONS) or target.startswith(("assets/", "../assets/")):
                warnings.add("部分相对链接未找到对应文件，已保留原链接")

        body = _links(_body(data[path]), convert)
        total += len(body.encode())
        _check(total <= MAX_ARCHIVE, "笔记内容过大，请分批导入")
        for p in info.get("attachments", []):
            if p in available and p not in ids:
                refs[asset(p)] = None
        notes.append(dict(id=mid, body=body, folder=info.get("folder", parent),
                          title=info.get("title", posixpath.splitext(filename)[0]),
                          created=info.get("created", times[path]), updated=info.get("updated", times[path]),
                          star=info.get("star", False), attachments=list(refs), meta={}))
    if available.difference(files, ids):
        warnings.add("未被引用的文件未导入")
    return notes, list(files.values()), sorted(warnings)


def _write_vault(notes, files, obsidian):
    output, note_paths, file_paths, taken, counters = {}, {}, {}, set(), {}
    index = {"notes": {}, "assets": {}}

    def unique(path):
        stem, ext = posixpath.splitext(path)
        new, i = path, counters.get(path.casefold(), 1)
        while new.casefold() in taken:
            i += 1
            new = f"{stem}-{i}{ext}"
        counters[path.casefold()] = i
        taken.add(new.casefold())
        return new

    for n in notes:
        title = n["title"] or datetime.fromtimestamp(n["created"], CST).strftime("%Y-%m-%d %H-%M-%S")
        folder = [_name(part) for part in n["folder"].split("/") if part]
        path = unique("/".join([*folder, _name(title) + ".md"]))
        note_paths[n["id"]] = path
        index["notes"][path] = {k: n[k] for k in ("id", "title", "folder", "created", "updated", "star")}
    for fid, f in files.items():
        path = unique("assets/" + _name(f["name"]))
        output[path] = f["data"]
        file_paths[fid] = path
        index["assets"][path] = {k: f[k] for k in ("id", "name", "mime")}
    total = 0
    for n in notes:
        path = note_paths[n["id"]]
        index["notes"][path]["attachments"] = [file_paths[k] for k in n["attachments"]]

        def convert(dest, label):
            if dest.startswith(NOTE):
                target = note_paths.get(dest[len(NOTE):])
            elif dest.startswith(ASSET):
                target = file_paths.get(dest[len(ASSET):])
            else:
                return
            if target:
                if obsidian and not any(c in target + label for c in "#|^[]"):
                    name = target.removesuffix(".md") if dest.startswith(NOTE) else target
                    return f"[[{name}|{label}]]"
                return f"[{label}]({quote(posixpath.relpath(target, posixpath.dirname(path)))})"

        output[path] = _links(n["body"], convert).encode()
        total += len(output[path])
        _check(total <= MAX_ARCHIVE, "笔记内容过大，请分批导出")
    output[".zhixu-index.json"] = _encode(index)
    return output


def pack(notes, files, mode):
    """Build a standard ZIP. Export only the requested records and their attachments."""
    _check(mode in MODES, "不支持此导出格式")
    now = int(time.time())
    selected = {fid for n in notes for fid in n["attachments"]}
    by_id = {f["id"]: f for f in files if f["id"] in selected}
    _check(selected == set(by_id), "缺少笔记附件")
    try:
        if mode == "memos":
            output = _write_memos(notes, by_id, now)
        else:
            output = _write_vault(notes, by_id, mode == "obsidian")
        _check(len(output) <= MAX_ENTRIES and sum(map(len, output.values())) <= MAX_ARCHIVE,
               "导出内容过大，请分批导出")
        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w") as z:
            for path, blob in output.items():
                entry = zipfile.ZipInfo(_safe(path), time.gmtime(now)[:6])
                entry.extra = struct.pack("<HHBI", 0x5455, 5, 1, now)
                z.writestr(entry, blob, compress_type=zipfile.ZIP_DEFLATED)
        _check(buffer.tell() <= MAX_ARCHIVE, "压缩包超过 64 MB，请分批导出")
        return buffer.getvalue()
    except Invalid:
        raise
    except (TypeError, AttributeError, LookupError, ValueError, OverflowError, OSError, RecursionError):
        raise Invalid("笔记或附件的元数据不符合目标格式") from None
