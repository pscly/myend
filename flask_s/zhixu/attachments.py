"""Authenticated, account-scoped task photos. COS stores only encrypted objects."""
import io
import re
import secrets
import time
from contextlib import closing

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from flask import Blueprint, Response, abort, current_app, jsonify, request
from flask_login import current_user, login_required
from PIL import Image, ImageOps
from qcloud_cos import CosConfig, CosS3Client

from .store import connect

bp = Blueprint("attachments", __name__)
MAX_SIZE = 8 * 1024 * 1024


def _storage():
    # The preview injects an expiring STS grant. Deployed builds use the existing
    # server-only COS configuration. Never include credentials in a home payload.
    provider = current_app.config.get("TODO_COS_PROVIDER")
    if provider:
        return provider()
    import os
    cfg = os.y.data2
    if not all(cfg.get(k) for k in ("COS_BUCKET", "COS_REGION", "COS_SECRET_ID", "COS_SECRET_KEY")):
        raise RuntimeError("COS is not configured")
    config = CosConfig(Region=cfg["COS_REGION"], SecretId=cfg["COS_SECRET_ID"],
                       SecretKey=cfg["COS_SECRET_KEY"], Scheme="https", Timeout=12)
    return CosS3Client(config), cfg["COS_BUCKET"]


def _path(owner, key):
    prefix = current_app.config.get("TODO_COS_PREFIX", "zhixu/todo/")
    return f"{prefix}{owner}/{key}.bin"


def _convert(raw):
    # Decode and re-encode static images only. Drop metadata including GPS.
    with Image.open(io.BytesIO(raw), formats=("JPEG", "PNG", "WEBP")) as image:
        if image.width * image.height > 24000000 or getattr(image, "is_animated", False):
            raise ValueError("Invalid image dimensions or animation")
        image.thumbnail((2560, 2560), Image.Resampling.LANCZOS)
        pixels = ImageOps.exif_transpose(image).convert("RGBA")
        pixels.info.clear()
        result = io.BytesIO()
        pixels.save(result, format="WEBP", quality=90, method=4)
        if result.tell() > MAX_SIZE:
            raise ValueError("Converted image too large")
        return result.getvalue()


@bp.post("/api/todo/images")
@login_required
def upload():
    return upload_for(current_user.key)


def upload_for(owner):
    if request.mimetype not in {"image/jpeg", "image/png", "image/webp"}:
        abort(415)
    try:
        image = _convert(request.get_data(cache=False))
    except (OSError, Image.DecompressionBombError, ValueError, SyntaxError, OverflowError):
        abort(422)
    key = secrets.token_hex(16)
    secret = AESGCM.generate_key(bit_length=256)
    nonce = secrets.token_bytes(12)
    path = _path(owner, key)
    body = nonce + AESGCM(secret).encrypt(nonce, image, path.encode())
    try:
        client, bucket = _storage()
        client.put_object(Bucket=bucket, Key=path, Body=body,
                          ContentType="application/octet-stream", CacheControl="no-store")
    except Exception as exc:
        current_app.logger.warning("COS image upload failed: %s", type(exc).__name__)
        abort(502)
    with closing(connect()) as db, db:
        db.execute("INSERT INTO todo_images(owner,id,secret,created) VALUES(?,?,?,?)",
                   (owner, key, secret, int(time.time())))
    return jsonify(id=key), 201


@bp.get("/home/todo/images/<key>")
def image(key):
    if not current_user.is_authenticated:
        abort(401)
    if request.headers.get("Sec-Fetch-Site") == "cross-site" or not re.fullmatch("[a-f0-9]{32}", key):
        abort(404)
    return image_for(current_user.key, key)


def image_for(owner, key):
    with closing(connect()) as db:
        row = db.execute("SELECT secret FROM todo_images WHERE owner=? AND id=?", (owner, key)).fetchone()
    if not row:
        abort(404)
    path = _path(owner, key)
    try:
        client, bucket = _storage()
        stream = client.get_object(Bucket=bucket, Key=path)["Body"].get_raw_stream()
        with closing(stream):
            ciphertext = stream.read(MAX_SIZE + 29)
        pixels = AESGCM(row["secret"]).decrypt(ciphertext[:12], ciphertext[12:], path.encode())
    except Exception as exc:
        current_app.logger.warning("COS image read failed: %s", type(exc).__name__)
        abort(502)
    return Response(pixels, mimetype="image/webp", headers={"Cross-Origin-Resource-Policy":"same-origin"})


def check_references(db, owner, home):
    refs = {key for task in home.get("todo", {}).get("todos", []) for key in task.get("images", [])}
    if refs:
        owned = {r[0] for r in db.execute("SELECT id FROM todo_images WHERE owner=?", (owner,))}
        if not refs <= owned:
            raise ValueError("Unavailable task attachment")
