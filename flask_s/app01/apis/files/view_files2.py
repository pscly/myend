import hmac
from flask import Blueprint, request, jsonify, current_app, g, send_file, render_template, redirect
from app01 import myfuncs
from addict import Dict
from utils import send_email
from datetime import datetime
import time
import os
from entities import data_saves
from utils import core
from .drive import simple_name, sizes_for, web_upload, upload_error
from flask_login import current_user

service_name = 'files2'

bp = Blueprint(service_name, __name__, url_prefix=f'/{service_name}')


def get_files2_pwd():
    return str(os.y.config.get("FILES2_PWD") or "")


def check_files2_pwd():
    expected = get_files2_pwd()
    supplied = request.values.get("pwd", "")
    return bool(expected.strip()) and hmac.compare_digest(supplied.encode(), expected.encode())


def is_files2_allowed():
    return not should_require_pwd_input() or check_files2_pwd()


def should_require_pwd_input():
    return not (current_user.is_authenticated and getattr(current_user, "drive_access", True))


def redirect_to_files():
    return redirect('/files')


@bp.before_app_request
def protect_stored_files():
    # Keep old static links subject to the same drive access checks.
    if request.endpoint != "static":
        return
    filename = os.path.normpath(request.view_args.get("filename", ""))
    folder, _, name = filename.partition("/")
    if folder != "up_files2":
        return
    if not is_files2_allowed() or not simple_name(name):
        return redirect_to_files()
    return down(name)


@bp.after_app_request
def private_response_headers(response):
    if request.blueprint == service_name or (
        request.endpoint == "static" and
        os.path.normpath(request.view_args.get("filename", "")).startswith("up_files2/")
    ):
        response.cache_control.no_store = True
        response.headers["Referrer-Policy"] = "no-referrer"
    return response


def log_drive_visit(action):
    data = myfuncs.get_datas(request)
    data["data"].pop("pwd", None)
    data["urls"] = request.base_url
    data_saves.save_data(data, 1, action)


@bp.route('/', methods=('GET', 'POST'))
def index():
    if not is_files2_allowed():
        return redirect_to_files()
    log_drive_visit(service_name)
    files = core.get_files(f'{os.y.up_files_path}2')
    return render_template(
        'down.html',
        files=files,
        file_sizes=sizes_for(f"{os.y.up_files_path}2", files),
        require_pwd=should_require_pwd_input(),
        pwd=request.values.get('pwd', ''),
    )


@bp.route('/<string:file_name>', methods=('GET',))
def down(file_name):
    if not is_files2_allowed():
        return redirect_to_files()
    log_drive_visit(f'{service_name}/down')
    x = os.path.join(f'{os.y.up_files_path}2', file_name)
    if os.path.isfile(x):
        response = send_file(x, as_attachment=request.args.get("download") == "1")
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Content-Security-Policy"] = "sandbox"
        return response
    return jsonify({'msg': '文件不存在'})


@bp.route(rule='/up', methods=('GET', 'POST'))
def up_file():
    log_drive_visit(f'{service_name}/up')
    if request.method == "GET":
        return render_template(
            'up_file.html',
            require_pwd=should_require_pwd_input(),
            pwd=request.values.get('pwd', ''),
        )

    if request.method == 'POST':
        require_pwd = should_require_pwd_input()
        if not is_files2_allowed():
            return upload_error("密码错误，文件未上传", require_pwd)
        if request.form.get("drive_ui") == "1":
            return web_upload(f"{os.y.up_files_path}2", require_pwd)
        file = request.files.get("file")
        if not file or not file.filename:
            return upload_error("请先选择一个文件。", require_pwd)
        file_name = request.form.get('file_name') or file.filename
        if not simple_name(file_name):
            return jsonify({"msg": "文件名无效，请使用不含路径的文件名。"}), 400
        myfuncs.save_file(request.files.get('file'),
                          os.path.join(f'{os.y.up_files_path}2', file_name))
        return render_template('down_ok.html')
