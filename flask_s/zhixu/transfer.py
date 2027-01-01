"""Portable task data. Never serialize an entire home or any credentials."""
import csv
import io
import json
import re
import zipfile
from uuid import uuid4

from .todos import validate_board

FIELDS = ["id", "parent", "title", "due", "done", "important", "bucket", "note", "folded"]


def _cell(value):
    # Escape spreadsheet formula prefixes, including after leading whitespace.
    if isinstance(value, str) and (value.startswith(("'", "\t", "\r", "\n")) or value.lstrip().startswith(("=", "+", "-", "@"))):
        return "'" + value
    return value


def markdown(board, with_images=False):
    groups = {}
    for task in board["todos"]:
        groups.setdefault(task["parent"], []).append(task)
    lines = ["# 知序待办", ""]

    def emit(t, depth):
        prefix = "  " * depth
        line = prefix + ("- [x] " if t["done"] else "- [ ] ") + " ".join(t["title"].splitlines())
        if t["important"]:
            line += " ⏫"
        if t["due"]:
            line += " 📅 " + t["due"]
        lines.append(line)
        for part in t["note"].splitlines():
            lines.append(prefix + "  > " + part)
        if with_images:
            for key in t.get("images", []):
                lines.append(prefix + "  ![](images/" + key + ".webp)")
        for child in groups.get(t["id"], []):
            emit(child, depth + 1)

    for name in ["", *board["lists"]]:
        lines.append("## " + (name or "收集箱"))
        for task in groups.get("", []):
            if task.get("bucket", "") == name:
                emit(task, 0)
        lines.append("")
    return "\n".join(lines)


def export_board(board, fmt, read_image=None):
    if fmt == "md":
        return markdown(board).encode(), "text/markdown"
    if fmt == "csv":
        buffer = io.StringIO(newline="")
        writer = csv.writer(buffer)
        writer.writerow(FIELDS)
        for task in board["todos"]:
            writer.writerow([_cell(task.get(k, "")) for k in FIELDS])
        return buffer.getvalue().encode("utf-8-sig"), "text/csv"
    payload = json.dumps({"format":"zhixu-todo/1", **board}, ensure_ascii=False, indent=2).encode()
    if fmt == "json":
        return payload, "application/json"
    if fmt == "zip" and read_image:
        keys = {key for t in board["todos"] for key in t.get("images", [])}
        if len(keys) > 100:
            raise ValueError("Too many images for one archive")
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as z:
            z.writestr("tasks.json", payload)
            z.writestr("tasks.md", markdown(board, True))
            for key in sorted(keys):
                z.writestr("images/" + key + ".webp", read_image(key))
                if buf.tell() > 64 * 1024 * 1024:
                    raise ValueError("Archive too large")
        return buf.getvalue(), "application/zip"
    raise ValueError("Unsupported format")


def _boolean(value):
    if isinstance(value, bool):
        return value
    if str(value).lower() in ("0","false","no","","否"):
        return False
    if str(value).lower() in ("1","true","yes","x","是"):
        return True
    raise ValueError("Invalid boolean")


def _task(row, now):
    if not isinstance(row, dict) or not set(row) <= set(FIELDS) | {"images"}:
        raise ValueError("Unsupported field")
    task = dict(id=uuid4().hex, parent="", due="", done=0, note="", folded=False, important=False)
    task.update(row)
    if not task["id"]:
        task["id"] = uuid4().hex
    if not task.get("bucket"):
        task.pop("bucket", None)
    for name in ("important", "folded"):
        task[name] = _boolean(task[name])
    done = task["done"]
    if isinstance(done, str) and done.isdigit() and int(done)>1:
        done = int(done)
    if type(done) is not int:
        done = now if _boolean(done) else 0
    task["done"] = done
    return task


def _parse_md(text):
    rows, stack = [], []
    bucket = ""
    for line in text.splitlines():
        if line.startswith("## "):
            bucket = line[3:].strip()
            if bucket == "收集箱":
                bucket = ""
            stack.clear()
            continue
        if rows and line.lstrip().startswith("> "):
            last = rows[-1]
            last["note"] = (last["note"]+"\n" if "note" in last else "") + line.lstrip()[2:]
            continue
        match = re.match(r"^(\s*)[-*+] +\[([ xX])\]\s+(.+)", line)
        if not match:
            continue
        indent = len(match[1].expandtabs(4))
        while stack and stack[-1][0] >= indent:
            stack.pop()
        title = match[3].strip()
        due = re.search(r"\s+📅\s*(\d{4}-\d{2}-\d{2})$", title)
        if due:
            title = title[:due.start()].strip()
        row = dict(id=uuid4().hex, parent=stack[-1][1] if stack else "", title=title.removesuffix(" ⏫"),
                   important=title.endswith(" ⏫"), done=match[2]!=" ", due=due[1] if due else "")
        if bucket and not stack:
            row["bucket"] = bucket
        rows.append(row)
        stack.append((indent, row["id"]))
    return rows


def parse(raw, fmt, now):
    text = raw.decode("utf-8-sig")
    names = []
    if fmt == "json":
        payload = json.loads(text)
        if isinstance(payload,list):
            rows = payload
        elif isinstance(payload,dict) and payload.get("format","zhixu-todo/1")=="zhixu-todo/1":
            names,rows=payload.get("lists",[]),payload["todos"]
        else:
            raise ValueError("Invalid JSON")
    elif fmt == "csv":
        reader = csv.DictReader(io.StringIO(text,newline=""))
        if not reader.fieldnames or "title" not in reader.fieldnames or len(set(reader.fieldnames)) != len(reader.fieldnames):
            raise ValueError("CSV requires title")
        rows=[{k:(v[1:] if v.startswith("'") and _cell(v[1:])==v else v)
               for k,v in row.items()} for row in reader]
    elif fmt == "md":
        rows=_parse_md(text)
    else:
        raise ValueError("Expected json, md or csv")
    if not isinstance(rows,list) or not isinstance(names,list) or (not rows and not names):
        raise ValueError("No tasks")
    tasks=[_task(r,now) for r in rows]
    for task in tasks:
        if "bucket" in task and task["bucket"] not in names:
            names.append(task["bucket"])
    board = dict(lists=names,todos=tasks)
    if fmt == "json" and isinstance(payload, dict) and "homeHidden" in payload:
        board["homeHidden"] = payload["homeHidden"]
    validate_board(board)
    return board


def append(board, incoming):
    """Append only. The same ID must never overwrite an existing task."""
    ids = {t["id"] for t in board["todos"]}
    added=[t for t in incoming["todos"] if t["id"] not in ids]
    if any(t["parent"] in ids for t in added):
        raise ValueError("Parent ID collision")
    lists=[n for n in incoming["lists"] if n not in board["lists"]]
    # Existing categories retain the destination account's display preference.
    new = set(lists)
    if not board["todos"] and not board["lists"] and "homeHidden" not in board:
        new.add("")
    hidden = [n for n in incoming.get("homeHidden", []) if n in new]
    if hidden:
        board.setdefault("homeHidden", []).extend(hidden)
    board["lists"].extend(lists)
    board["todos"].extend(added)
    return dict(added=len(added), skipped=len(incoming["todos"])-len(added), lists=len(lists))
