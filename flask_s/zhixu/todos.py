"""Validate the account task board and legacy page checklists."""
from datetime import date
import re


def validate_board(board):
    if not isinstance(board, dict) or set(board) - {"homeHidden"} != {"todos","lists"}:
        raise ValueError("Invalid board")
    names = board["lists"]
    if not isinstance(names, list) or not all(
        isinstance(n, str) and n.strip() == n and 0 < len(n) <= 64
        and n.isprintable() and n not in {"*", "收集箱", "全部清单"} for n in names
    ) or len(set(names)) != len(names):
        raise ValueError("Invalid list name")
    # Empty name is the inbox. Older boards show all categories by default.
    hidden = board.get("homeHidden", [])
    available = {"", *names}
    if (not isinstance(hidden, list)
            or not all(isinstance(n, str) and n in available for n in hidden)
            or len(hidden) != len(set(hidden))):
        raise ValueError("Invalid home categories")
    validate_todos(board["todos"], set(names))


def validate_todos(tasks, names=None):
    if not isinstance(tasks, list) or len(tasks) > (2000 if names is None else 20000):
        raise ValueError("Invalid list")
    by_id = {}
    for task in tasks:
        if not isinstance(task, dict) or task.keys() - {"bucket", "images"} != {
            "id", "parent", "title", "due", "note", "important", "done", "folded"
        }:
            raise ValueError("Invalid task")
        if "bucket" in task and (names is None or task["parent"] or not isinstance(task["bucket"], str)
                                  or task["bucket"] not in names):
            raise ValueError("Only root tasks may select a list")
        if "images" in task:
            images = task["images"]
            if (names is None or not isinstance(images, list) or len(images) > 9
                    or not all(isinstance(k, str) and re.fullmatch("[a-f0-9]{32}", k) for k in images)
                    or len(set(images)) != len(images)):
                raise ValueError("Invalid task attachments")
        key = task["id"]
        if not (isinstance(key, str) and re.fullmatch(r"[a-zA-Z0-9_-]{1,72}", key)
                and key not in {"__proto__", "constructor", "prototype"}
                and key not in by_id and isinstance(task["parent"], str)):
            raise ValueError("Invalid task ID")
        if not (isinstance(task["title"], str) and task["title"].strip()
                and len(task["title"]) <= 180 and isinstance(task["note"], str)
                and len(task["note"]) <= 5000 and type(task["important"]) is bool
                and type(task["folded"]) is bool and type(task["done"]) is int
                and 0 <= task["done"] < 10**14):
            raise ValueError("Invalid task fields")
        due = task["due"]
        if not isinstance(due, str) or (due and (
            not re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", due)
            or not 1900 <= date.fromisoformat(due).year <= 9999
        )):
            raise ValueError("Invalid calendar date")
        by_id[key] = task

    for task in tasks:
        parent = task["parent"]
        depth = 1
        while parent:
            depth += 1
            if depth > 8 or parent not in by_id:
                raise ValueError("Missing parent, cycle or excessive depth")
            if not task["done"] and by_id[parent]["done"]:
                raise ValueError("Unfinished child under a completed task")
            parent = by_id[parent]["parent"]


def prepare_home(home):
    """Read an older home without writing it. Remap repeated IDs consistently."""
    from uuid import uuid5, NAMESPACE_URL
    board = home.setdefault("todo", {"todos": [], "lists": []})
    used = {task["id"] for task in board["todos"]}
    for page in home["pages"]:
        old = page.pop("todos", [])
        if not old:
            continue
        name = None
        if page["id"] != "notes":
            base = page["name"].strip()[:48] or "原清单"
            name = base
            n = 1
            while name in ["*", "收集箱", "全部清单", *board["lists"]]:
                n += 1
                name = f"{base} · {n}"
            board["lists"].append(name)
        ids = {}
        for task in old:
            key = task["id"]
            while key in used:
                key = uuid5(NAMESPACE_URL, page["id"] + ":" + key).hex
            ids[task["id"]] = key
            used.add(key)
        for task in old:
            item = dict(task, id=ids[task["id"]], parent=ids.get(task["parent"], ""))
            if name and not item["parent"]:
                item["bucket"] = name
            board["todos"].append(item)
    return home
