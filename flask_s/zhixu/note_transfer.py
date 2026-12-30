"""Private transfers, validated in memory. Untrusted archives never reach the filesystem."""
from urllib.parse import unquote
from flask import Blueprint, Response, request, jsonify
from flask_login import current_user
from . import module_store as store, notebook

bp = Blueprint("note_transfer", __name__)


@bp.errorhandler(store.Problem)
def problem(error):
    return jsonify(error=str(error)), error.status


@bp.post("/api/notes/import")
def import_archive():
    from . import note_archive
    name = unquote(request.headers.get("X-Filename", ""))
    preview = request.args.get("confirm") != "1"
    try:
        notes, files, warnings = note_archive.parse(request.get_data(cache=False), name)
    except ValueError as exc:
        raise store.Problem(str(exc)) from None
    result = notebook.import_notes(current_user.key, notes, files, preview=preview)
    result.update(preview=preview, total=len(notes), files=len(files), warnings=warnings[:25])
    return jsonify(result)


@bp.post("/api/notes/export")
def export_archive():
    from . import note_archive
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or data.get("mode") not in ("markdown", "obsidian", "memos"):
        raise store.Problem("请选择导出格式")
    ids = data.get("ids")
    if not isinstance(ids, list) or not ids or any(not isinstance(i, str) for i in ids):
        raise store.Problem("请选择要导出的笔记")
    owner = current_user.key
    view = notebook.snapshot(owner)
    chosen = set(ids)
    notes = [n for n in view["notes"] if n["id"] in chosen and not n["deleted"]]
    if len(notes) != len(chosen):
        raise store.Problem("笔记已变化，请刷新后重新选择", 409)
    assets = {key for note in notes for key in note["attachments"]}
    size = sum(f["size"] for f in view["files"] if f["id"] in assets)
    size += sum(len(n["body"].encode()) for n in notes)
    if size > 60 * store.MB:
        raise store.Problem("单次导出上限为 60 MB，请分批导出", 413)
    files = [notebook.read_file(owner, key) for key in sorted(assets)]
    try:
        payload = note_archive.pack(notes, files, data["mode"])
    except ValueError as exc:
        raise store.Problem(str(exc)) from None
    return Response(payload, mimetype="application/zip", headers={
        "Content-Disposition": "attachment; filename=notes.zip"})
