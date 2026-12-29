"""Validate shared shortcut contents and per-device arrangements before saving."""
import re
from urllib.parse import urlsplit

_RESERVED = {"__proto__", "prototype", "constructor"}
_SIZES = ("icon", "bar", "wide", "square", "box")
_ART = ("sunset", "land10", "land13", "lake", "forest", "land9", "night", "land16", "plain", "same", "upload")


def _need(ok):
    if not ok:
        raise ValueError("Invalid shortcut layout")


def _id(value):
    return (isinstance(value, str) and re.fullmatch(r"[A-Za-z0-9_-]{1,72}", value)
            and value not in _RESERVED)


def _number(value, low=0, high=65536):
    # Exclude booleans as well as non-finite floats.
    return type(value) in (int, float) and low <= value <= high


def _names(values, validator=lambda s: isinstance(s, str) and s.strip()):
    _need(isinstance(values, list) and all(validator(x) for x in values))
    _need(len(values) == len(set(values)))


def _picture(data, background=False):
    if data == "":
        return
    mime = "webp" if background else "(?:webp|png)"
    _need(isinstance(data, str) and len(data) <= (6_000_000 if background else 110_000)
          and re.fullmatch(r"data:image/" + mime + r";base64,[A-Za-z0-9+/]+=*", data))


def _layout(cfg):
    _need(isinstance(cfg, dict))
    for key, values in (("skin", ("mist", "paper", "night")), ("art", _ART),
                        ("mode", ("mix", "one", "two", "icons", "group")),
                        ("align", ("left", "right", "center"))):
        if key in cfg:
            _need(cfg[key] in values)
    for key in ("priority", "photo"):
        if key in cfg:
            _need(_id(cfg[key]))
    for key in ("opacity", "round", "blur"):
        if key in cfg:
            _need(_number(cfg[key], 0, 100))
    for key in ("dense", "simple"):
        _need(type(cfg.get(key, False)) is bool)
    _picture(cfg.get("photoData", ""), background=True)
    groups = cfg.get("groupByTile", {})
    _need(isinstance(groups, dict) and all(_id(k) and isinstance(v, str) and v.strip() for k,v in groups.items()))
    spacers = cfg.get("spacers", {})
    _need(isinstance(spacers, dict))
    for key, spec in spacers.items():
        _need(_id(key) and re.fullmatch(r"blank_[a-f0-9-]{12}", key)
              and isinstance(spec, dict) and isinstance(spec.get("group"), str)
              and spec["group"].strip() and spec.get("size") in _SIZES)
    _names(cfg.get("groupOrder", []))
    _names(cfg.get("fold", []))
    _names(cfg.get("order", []), _id)
    if "bounds" in cfg:
        box = cfg["bounds"]
        _need(isinstance(box, dict) and _number(box.get("w"), 1) and _number(box.get("h"), 1)
              and _number(box.get("x", 0)) and _number(box.get("y", 0))
              and type(box.get("square", False)) is bool)
    # Legacy entries can outlive a move, a group rename or a deletion.
    for key in ("slots", "sizes", "xy", "boundsByTile"):
        entries = cfg.get(key, {})
        _need(isinstance(entries, dict) and all(_id(k) for k in entries))
        for v in entries.values():
            if key == "sizes":
                _need(v in _SIZES)
            elif key == "slots":
                _need(type(v) is int and 0 <= v < 20000)
            elif key == "xy":
                if isinstance(v, dict) and "rowIndex" in v:
                    _need(type(v["rowIndex"]) is int and 0 <= v["rowIndex"] <= 40000)
                _need(isinstance(v, dict) and _number(v.get("fraction"), 0, 1)
                      and _number(v.get("top"), 0, 2_000_000))
            else:
                if isinstance(v, dict) and "rows" in v:
                    _need(type(v["rows"]) is int and 1 <= v["rows"] <= 1024)
                _need(isinstance(v, dict) and _number(v.get("fraction"), 0, 1)
                      and v["fraction"] > 0 and _number(v.get("height"), 1)
                      and type(v.get("square", False)) is bool)


def _item(row):
    _need(isinstance(row, dict) and _id(row.get("id")) and row["id"] not in ("desk", "home")
          and _id(row.get("parent")) and isinstance(row.get("group"), str)
          and isinstance(row.get("name"), str) and row["name"].strip()
          and _id(row.get("icon")) and type(row.get("color")) is int and 0 <= row["color"] < 8
          and row.get("size") in _SIZES and row.get("kind") in ("link", "folder", "note", "widget")
          and isinstance(row.get("text", ""), str))
    _picture(row.get("iconData", ""))
    url = row.get("url", "")
    if row["kind"] == "link":
        _need(isinstance(url, str) and not re.search(r"[\x00-\x20\\]", url))
        parsed = urlsplit(url)
        _need(parsed.scheme in ("http", "https") and parsed.hostname
              and parsed.username is None and parsed.password is None)
        _ = parsed.port
    else:
        _need(url == "")
    if row["kind"] == "widget":
        _need(row.get("widget") in ("tasks", "calendar", "time"))
    tasks = row.get("tasks", [])
    _need(isinstance(tasks, list) and all(isinstance(t, dict) and isinstance(t.get("name"), str)
          and type(t.get("done")) is bool for t in tasks))


def check_mix(mix):
    _need(isinstance(mix, dict) and type(mix.get("version")) is int and mix["version"] == 1
          and isinstance(mix.get("items"), list) and isinstance(mix.get("prefs"), dict))
    # Keep the home document's reserved-key rule for old extension fields too.
    todo = [mix]
    while todo:
        value = todo.pop()
        if isinstance(value, dict):
            _need(not _RESERVED.intersection(value))
            todo.extend(value.values())
        elif isinstance(value, list):
            todo.extend(value)
    prefs, items = mix["prefs"], {}
    folders = {"desk"}
    for row in mix["items"]:
        _item(row)
        key = row["id"]
        _need(key not in items)
        items[key] = row
        if row["kind"] == "folder":
            folders.add(key)
    _names(mix.get("pins"), _id)
    _need(all(i in items for i in mix["pins"]) and set(prefs) - {"home"} == folders)
    groups = {}
    for key, cfg in prefs.items():
        _layout(cfg)
        _names(cfg.get("groups"))
        _need(cfg["groups"])
        groups[key] = set(cfg["groups"])
        for device in ("phone", "desktop"):
            layout = cfg.get(device, {})
            _layout(layout)
            _need(not items.keys() & layout.get("spacers", {}).keys())
    for row in items.values():
        _need(row["parent"] in folders and row["group"] in groups[row["parent"]])

    # Iterative, linear-time traversal, even for deeply nested folders.
    rooted = {"desk"}
    for key in folders:
        trail = set()
        while key not in rooted:
            _need(key not in trail)
            trail.add(key)
            key = items[key]["parent"]
        rooted.update(trail)
