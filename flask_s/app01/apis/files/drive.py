"""Presentation data and shared handling for the two drive web forms."""
import os
from pathlib import Path
import shutil
import tempfile

from flask import jsonify, render_template, request


def sizes_for(folder, rows):
    sizes = {}
    for _, name, *_ in rows:
        try:
            sizes[name] = (Path(folder) / name).stat().st_size
        except OSError:
            # A file can disappear between listing and rendering.
            continue
    return sizes


def simple_name(name):
    return (bool(name) and name not in {".", ".."} and name.isprintable()
            and "/" not in name and "\\" not in name and len(os.fsencode(name)) <= 255)


def async_upload():
    return request.headers.get("X-Requested-With") == "XMLHttpRequest"


def upload_error(message, require_pwd=False):
    if async_upload():
        return jsonify(ok=False, message=message)
    return render_template("up_file.html", require_pwd=require_pwd, error_msg=message)


def web_upload(folder, require_pwd=False, limit=None):
    """Keep each completed web upload separate, including concurrent same-name uploads."""
    upload = request.files.get("file")
    if not upload or not upload.filename:
        return upload_error("请先选择一个文件。", require_pwd)
    requested = request.form.get("file_name", "").strip()
    name = requested or upload.filename
    extension = Path(upload.filename).suffix
    if requested and extension and not Path(requested).suffix:
        name += extension
    if not simple_name(name) or name == "up" or name.startswith("y_") or len(os.fsencode(name)) > 245:
        return upload_error("请换一个简短的文件名，不要使用路径、保留名称或特殊控制字符。", require_pwd)
    upload.seek(0, os.SEEK_END)
    size = upload.tell()
    upload.seek(0)
    if size == 0:
        return upload_error("文件内容为空，请重新选择。", require_pwd)
    if limit and size > limit:
        return upload_error("文件超过 150 MB，请压缩或更换文件。", require_pwd)
    path = Path(folder)
    try:
        path.mkdir(parents=True, exist_ok=True)
        # Publish only fully written files. The directory listing ignores y_ temporary files.
        with tempfile.NamedTemporaryFile(dir=path, prefix="y_upload_") as tmp:
            shutil.copyfileobj(upload.stream, tmp)
            tmp.flush()
            stem, ext = os.path.splitext(name)
            for i in range(1000):
                saved = name if i == 0 else f"{stem} ({i}){ext}"
                try:
                    os.link(tmp.name, path / saved)
                    break
                except FileExistsError:
                    continue
            else:
                return upload_error("同名文件过多，请修改文件名。", require_pwd)
    except OSError:
        return upload_error("暂时无法保存，请检查文件名后重试。", require_pwd)
    if async_upload():
        return jsonify(ok=True, filename=saved, renamed=saved != name)
    return render_template("down_ok.html", saved_name=saved, renamed=saved != name, require_pwd=require_pwd)
