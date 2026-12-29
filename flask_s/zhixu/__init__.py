"""Zhixu homepage and per-account synchronization."""
from contextlib import closing
from html import escape
import os, json, re, secrets, time
from pathlib import Path
from urllib.parse import urlsplit
from flask import Blueprint, request, jsonify, session, abort, send_from_directory
from flask_login import current_user, login_required, logout_user
from . import journal, attachments, todo_api
from .mix_check import check_mix
from .todos import validate_todos, validate_board, prepare_home
from .store import connect, registration, seed, save_home

ROOT = Path(__file__).resolve().parent
VERSION = json.loads((ROOT / "package.json").read_text())["version"]
bp = Blueprint("zhixu", __name__, template_folder="templates")
bp.register_blueprint(journal.bp)
bp.register_blueprint(attachments.bp)
bp.register_blueprint(todo_api.api)
bp.register_blueprint(todo_api.web)


@bp.before_request
def scope():
    if not request.path.startswith("/api/"):
        return
    request.max_content_length = 8 * 1024 * 1024
    if request.endpoint in {"zhixu.todo_api.specification", "zhixu.todo_api.guide"}:
        return  # Allow links to public documentation from other sites.
    if request.headers.get("Sec-Fetch-Site") == "cross-site":
        abort(403)
    if request.blueprint == "zhixu.todo_api":
        return  # Dedicated Bearer authentication in todo_api.py.
    stamp = session.get("stamp")
    supplied = request.headers.get("X-Session", "")
    if (not current_user.is_authenticated or not stamp or not supplied.isascii()
            or not secrets.compare_digest(supplied, stamp)):
        abort(401)


@bp.after_request
def headers(r):
    r.headers["X-Zhixu-Version"] = VERSION
    if request.endpoint != "zhixu.asset":
        r.headers["Cache-Control"] = "private, no-store"
    r.headers["Referrer-Policy"] = "no-referrer"
    preview = request.path == "/home" and request.args.get("layoutPreview") == "phone"
    r.headers["X-Frame-Options"] = "SAMEORIGIN" if preview else "DENY"
    r.headers["X-Content-Type-Options"] = "nosniff"
    return r


@bp.post("/api/logout")
def signout():
    logout_user()
    session.clear()
    return "", 204


@bp.get("/brand.css")
def branding():
    return send_from_directory(ROOT, "brand.css")


@bp.get("/art/<name>", defaults={"folder": "art"})
@bp.get("/hou/<name>", defaults={"folder": "hou"})
def asset(folder, name):
    if not re.fullmatch("[a-z0-9]+[.]webp", name):
        abort(404)
    return send_from_directory(ROOT / folder, name, max_age=86400)


def template(filename):
    beian = escape(str(os.y.data2.get("BEIAN") or ""))
    return (ROOT / filename).read_text().replace("{{BEIAN}}", beian, 1)


@bp.route("/api/registration", methods=["GET", "POST"])
@login_required
def manage():
    if not current_user.admin:
        abort(403)
    with closing(connect()) as db, db:
        if request.method == "POST":
            data = request.get_json()
            mode = data.get("mode") if isinstance(data, dict) else None
            if mode not in ("invite", "public", "closed"):
                abort(400)
            db.execute("BEGIN IMMEDIATE")
            old = registration(db)
            invite = old["invite"]
            if mode != "invite":
                invite = None
            elif data.get("rotate") or not invite:
                invite = secrets.token_hex(6)
            db.execute(
                "UPDATE registration SET mode=?,invite=? WHERE id=1", (mode, invite)
            )
        return jsonify(dict(registration(db)))


def model(row):
    return dict(
        rev=row["rev"],
        updated=row["updated"],
        data=prepare_home(json.loads(row["body"])),
        change=row["change"],
    )


def current(c):
    return c.execute(
        "SELECT * FROM homes WHERE owner=?", (current_user.key,)
    ).fetchone()


@bp.get("/")
@bp.get("/home")
def index():
    if not current_user.is_authenticated:
        return (
            template("guest.html")
            .replace("/*PRIVATE*/", json.dumps(seed(), ensure_ascii=False), 1)
        )
    user = current_user.key
    with closing(connect()) as c, c:
        row = current(c)
        if not row:
            c.execute(
                "INSERT OR IGNORE INTO homes VALUES(?,1,?,?,NULL)",
                (user, int(time.time() * 1000), json.dumps(seed(), ensure_ascii=False)),
            )
            row = current(c)
        owner = has_presets(c)
        payload = model(row)
        if owner:
            sites = c.execute("SELECT sites FROM theme_owner WHERE account=?", (user,)).fetchone()[0]
            payload["sites"] = json.loads(sites)
        payload["records"] = journal.list_records(c, user)
    payload.update(
        blank=seed(),
        uid=user,
        name=current_user.id,
        stamp=session.setdefault("stamp", secrets.token_hex(24)),
        admin=current_user.admin,
        presets=owner,
    )
    encoded = json.dumps(payload, ensure_ascii=False).replace("<", r"\u003c")
    return (
        template("owner.html" if owner else "sync.html")
        .replace("/*ACCOUNT*/", encoded, 1)
    )


@bp.get("/api/home")
@login_required
def read():
    with closing(connect()) as c:
        row = current(c)
        if not row:
            abort(404)
        if request.args.get("since", type=int) == row["rev"]:
            return "", 204
        return jsonify(model(row))


def has_presets(c):
    return (
        c.execute(
            "SELECT 1 FROM theme_owner WHERE account=?", (current_user.key,)
        ).fetchone()
        is not None
    )


def check(data, owner):
    def require(condition):
        if not condition:
            raise ValueError()

    def ident(v):
        return (
            isinstance(v, str)
            and re.fullmatch("[0-9A-Za-z_-]{1,72}", v)
            and v not in ("__proto__", "constructor", "prototype")
        )

    def walk(v):
        if isinstance(v, list):
            for i in v:
                walk(i)
        if isinstance(v, dict):
            for k, i in v.items():
                require(k not in ("__proto__", "constructor", "prototype"))
                if k == "landing" and i == "@todo":
                    continue
                if k in ("id", "icon", "parentId", "landing") and i:
                    require(ident(i))
                if k == "shape":
                    require(i in ("round", "circle", "square"))
                if k == "density":
                    require(i in ("regular", "compact", "large"))
                if k == "extraRows":
                    require(type(i) == int and 0 <= i <= 1000)
                if k in (
                    "symbol",
                    "note",
                    "group",
                    "city",
                    "weather",
                    "title",
                    "name",
                    "url",
                    "iconData",
                ):
                    require(isinstance(i, str))
                if k == "size":
                    require(i in ("1x1", "2x1", "2x2"))
                if k == "cells":
                    require(
                        isinstance(i, dict)
                        and all(
                            ident(t) and type(n) == int and 0 <= n < 20000
                            for t, n in i.items()
                        )
                    )
                if k == "iconData" and i:
                    require(
                        len(i) < 110000
                        and re.fullmatch(
                            r"data:image/(?:webp|png);base64,[A-Za-z0-9+/]+=*", i
                        )
                    )
                walk(i)

    require(isinstance(data, dict) and "records" not in data)
    require(
        type(data["theme"]) == int
        and data["theme"] in (range(5) if owner else (4,))
        and type(data["scene"]) == int
        and 0 <= data["scene"] < 12
    )
    require(
        isinstance(data["hide"], list)
        and isinstance(data["place"]["city"], str)
        and -180 <= data["place"]["lon"] <= 180
    )
    require(isinstance(data["pages"], list) and data["pages"])
    require(isinstance(data["weather"], str) and data["rule"] in ("midnight", "zi"))
    require(type(data["scale"]) in (int, float) and 0.5 <= data["scale"] <= 2)
    if "todo" in data:
        validate_board(data["todo"])
    for page in data["pages"]:
        require(isinstance(page, dict))
        validate_todos(page.get("todos", []))
    prefs = data.get("heroPrefs", {})
    require(isinstance(prefs, dict) and len(prefs) <= 10)
    for key, opts in prefs.items():
        require(
            re.fullmatch(r"[0-4]-(phone|desktop)", key)
            and (owner or key.startswith("4-"))
        )
        require(
            isinstance(opts, dict)
            and set(opts) == {"hide", "scale"}
            and opts["scale"] in (0.84, 1, 1.1)
        )
        require(
            isinstance(opts["hide"], list)
            and all(ident(field) for field in opts["hide"])
        )
    layouts = data.get("heroLayouts", {})
    require(isinstance(layouts, dict) and len(layouts) <= 10)
    for key, widgets in layouts.items():
        require(
            re.fullmatch(r"[0-4]-(phone|desktop)", key)
            and (owner or key.startswith("4-"))
        )
        require(isinstance(widgets, dict) and len(widgets) <= 40)
        for name, box in widgets.items():
            require(
                ident(name)
                and isinstance(box, dict)
                and set(box) <= {"x", "y", "s", "off"}
            )
            for field, n in box.items():
                if field == "off":
                    require(isinstance(n, bool))
                elif field == "s":
                    require(type(n) in (float, int) and 0.1 <= n <= 3)
                else:
                    require(type(n) in (float, int) and 0 <= n <= 1)
    if "mix" in data:
        check_mix(data["mix"])
    walk({k: v for k, v in data.items() if k not in ("heroLayouts", "mix")})
    folders = data["spaces"] + ([data["company"]] if data.get("company") else [])
    pages = {p["id"] for p in data["pages"]}
    parents = {f["id"]: f["parentId"] for f in folders}
    for k in parents:
        visited = set()
        while k not in pages:
            require(k not in visited and k in parents)
            visited.add(k)
            k = parents[k]
    ids = set()
    for p in data["pages"] + folders:
        require(isinstance(p["items"], list) and isinstance(p["name"], str))
        for i in [p] + p["items"]:
            require(ident(i["id"]) and i["id"] not in ids)
            ids.add(i["id"])
        for i in p["items"]:
            require(
                i["kind"] in ("link", "note", "almanac") and isinstance(i["title"], str)
            )
            if i["kind"] == "link":
                url = urlsplit(i["url"])
                require(
                    url.scheme in ("https", "http")
                    and url.hostname
                    and not url.username
                    and not url.password
                )
                _ = url.port


@bp.put("/api/home")
@login_required
def write():
    body = request.get_json()
    try:
        base, data, change = body["base"], body["data"], body["change"]
        if type(base) != int or not re.fullmatch(r"[0-9a-f-]{36}", change):
            raise ValueError()
        with closing(connect()) as c:
            check(data, has_presets(c))
            attachments.check_references(c, current_user.key, data)
        raw = json.dumps(data, ensure_ascii=False, allow_nan=False)
        raw.encode()
    except (ValueError, TypeError, KeyError, AttributeError, RecursionError):
        return "", 422
    with closing(connect()) as c, c:
        c.execute("BEGIN IMMEDIATE")
        prev = current(c)
        if not prev:
            abort(404)
        if prev["change"] == change:
            return jsonify(rev=prev["rev"], updated=prev["updated"])
        if prev["rev"] != base or ("mix" not in data and "mix" in json.loads(prev["body"])):
            return jsonify(model(prev)), 409
        now = save_home(c, current_user.key, base, raw, change)
        return jsonify(rev=base + 1, updated=now)
