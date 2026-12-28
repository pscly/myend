from flask import (
    Blueprint,
    redirect,
    request,
    make_response,
    session,
    render_template,
    jsonify,
    send_from_directory,
    url_for,
)
from .. import myfuncs
import time
import random
import secrets
import sqlite3
from entities.mymongo import MyMongo1
from addict import Dict
from entities import data_saves
from utils.up_dns import up_dns1
from flask_login import login_user, logout_user, login_required, current_user
import os
from utils.core import hash_password, verify_password

from utils.login1 import (
    User,
    get_one_user,
)
from contextlib import closing
from zhixu.store import connect, registration, create_account
from app01.notes_data import (
    LEGACY_NOTE_MAP,
    NOTES_CATEGORIES,
    get_all_notes,
    get_note_with_neighbors,
)

service_name = "/"
bp = Blueprint(service_name, __name__)


@bp.route("/explore", methods=["GET"])
def index():
    data = myfuncs.get_datas(request)
    data_saves.save_data(data, 1, "gen")
    yyids = [28188427, 1407112865, 1919147134, 1453957944, 1886371886, 450853439]
    return render_template(
        "geng.html",
        yyid=random.choice(yyids),
        imgid=str(random.randint(1, 18)),
        beian=os.y.data2.BEIAN,
        notes=get_all_notes(),
        categories=NOTES_CATEGORIES,
    )


@bp.route("/notes", methods=["GET"])
@bp.route("/notes/", methods=["GET"])
def notes_index():
    return render_template(
        "notes_list.html",
        notes=get_all_notes(),
        categories=NOTES_CATEGORIES,
    )


@bp.route("/notes/<string:slug>", methods=["GET"])
def note_detail(slug):
    note, prev_note, next_note = get_note_with_neighbors(slug)
    if not note:
        return render_template("404.html", msg="未找到对应的学习笔记"), 404
    return render_template(
        "note_detail.html",
        note=note,
        prev_note=prev_note,
        next_note=next_note,
        all_notes=get_all_notes(),
    )


@bp.route("/robot.txt", methods=["GET"])
def robot():
    data = myfuncs.get_datas(request)
    data_saves.save_data(data, 1, "robot")
    return "User-agent: *\nDisallow: /"


@bp.route("/md", methods=["GET"])
def md():
    data = myfuncs.get_datas(request)
    data_saves.save_data(data, 1, "gen")
    return data


@bp.route("/emi/", methods=["GET", "POST"])
def emi():
    return redirect("/email/", request.base_url)


# 将 static/geng 文件夹下的文件列为跟目录下的文件(可以直接访问)
@bp.route("/<path:filename>", methods=["GET"])
def geng(filename):
    """
    todo: 上传文件处最好可以选择可以上传到此文件夹下 static/geng
    """
    mapped_slug = LEGACY_NOTE_MAP.get(filename)
    if mapped_slug:
        return note_detail(mapped_slug)
    return send_from_directory(os.path.join(os.y.static_folder, "geng"), filename)


def form_token():
    if "_form_token" not in session:
        session["_form_token"] = secrets.token_urlsafe(32)
    return session["_form_token"]


def token_valid():
    token = request.form.get("csrf_token", "")
    return bool(token and token.isascii() and secrets.compare_digest(token, session.get("_form_token", "")))


@bp.app_context_processor
def navigation():
    return {"form_token": form_token}


def destination():
    target = request.args.get("next", "")
    if target in {"/home", "/explore", "/files", "/files/", "/files/up", "/files2/", "/files2/up", "/notes", "/notes/"}:
        return target
    if any(target == "/notes/" + note["slug"] for note in get_all_notes()):
        return target
    return "/"


def begin_session(name):
    user = User()
    user.id = name
    session.clear()
    login_user(user)
    return redirect(destination(), code=303)


def account_page(registering):
    if current_user.is_authenticated:
        return redirect(destination())
    name = request.form.get("name", "")

    def page(error=None, field=None):
        with closing(connect()) as db:
            mode = registration(db)["mode"]
        response = make_response(render_template(
            "zhixu_login.html" if destination() == "/home" else "login.html",
            mode=mode, registering=registering, username=name,
            error=error, error_field=field, next_page=destination(),
        ))
        response.cache_control.no_store = True
        return response

    if request.method == "GET":
        return page()
    if not token_valid():
        return page("页面已过期，请重新填写并提交。")
    password = request.form.get("pwd", "")
    if not name.strip():
        return page("请填写用户名。", "name")
    if not password:
        return page("请填写密码。", "pwd")
    if registering:
        name = name.strip()
        if len(name) > 40 or not name.isprintable():
            return page("用户名请使用 1 至 40 个可见字符。", "name")
        if len(password) < 8 or len(password.encode("utf-8")) > 72 or not password.strip():
            return page("密码至少 8 个字符，最多 72 字节，不能全是空格。", "pwd")
        if password != request.form.get("confirm_pwd"):
            return page("两次输入的密码不一致。", "confirm_pwd")


    try:
        if registering:
            error = create_account(name, hash_password(password), request.form.get("y_code", "").strip())
            if error:
                return page(error, "y_code" if "邀请码" in error else "name")
        else:
            user = get_one_user(name)
            if not user or user.get("is_ban") or not verify_password(password, user.get("pwd")):
                return page("用户名或密码不正确，请重新输入。", "pwd")
        return begin_session(name)
    except (ValueError, TypeError, AttributeError):
        return page("请检查用户名和密码，重新输入后再试。", "pwd")
    except sqlite3.Error:
        return page("账号服务暂时不可用，请稍后再试。")


@bp.route("/login", methods=["GET", "POST"])
def login():
    return account_page(False)


@bp.route("/reg", methods=["GET", "POST"])
def register():
    return account_page(True)


@bp.route("/logout", methods=["POST"])
def logout():
    if token_valid():
        logout_user()
        session.clear()
    return redirect("/", code=303)


@bp.route("/ok1", methods=["GET", "POST"])
def ok1():
    # 如果用户已经登录
    if current_user.is_authenticated:
        return jsonify({"msg": "login ok, 11111", "user": current_user.id})
    return '<h1>你没有登录</h1>\n<a herf="http://127.0.0.1/login">no 登录 </a>'
