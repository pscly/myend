from flask import Flask, Blueprint
import yaml
import os
import json
from addict import Dict
from pathlib import Path
from flask_login import LoginManager, UserMixin

from app01.route import routers
from zhixu import bp as home
from utils.login1 import User, get_one_user
from utils.webpy import WebFunc

from pyaml_env import parse_config

def load_conf(mode: str, conf_name: str = "config.yaml"):
    """
    读取conf，
    mode: 是什么环境， 开发还是生产(DEVELOPMENT, PRODUCTION)
    conf_nae: 配置文件名
    """
    print(f'使用的是 {mode} 环境', )
    # with open(f"configs/{conf_name}", encoding="utf-8") as f:
    #     conf = yaml.safe_load(f)
    conf = parse_config(f"configs/{conf_name}")
    selected = conf[mode.upper()]
    selected["mongodb_user"] = os.getenv("MONGODB_USER") or "root"
    selected["mongodb_pwd"] = os.getenv("MONGODB_PWD", "")
    selected["SQLALCHEMY_DATABASE_URI"] = os.getenv("SQLALCHEMY_DATABASE_URI", "")
    selected["FILES2_PWD"] = os.getenv("FILES2_PWD", "")
    return selected


def load_json(path="configs/y_data.json"):
    js_path = Path(path)
    if (not js_path.exists()) or (os.path.getsize(path) < 3):
        with open(path, "w", encoding="utf-8") as f:
            json.dump(Dict({}), f)
    with open(path, "r", encoding="utf-8") as f:
        return Dict(json.load(f))


def save_json(data, path="configs/y_data.json"):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=4)


def create_app():
    app = Flask(
        "app",
        template_folder=os.path.join("static", "jinja_templates"),
        static_folder="static",
        static_url_path="/static",
    )
    mode = os.environ.get("MODE", "production")
    conf = load_conf(mode)
    app.config.update(conf)
    # 静态资源文件夹为 static和files
    os.y.root_path1 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    os.y.up_files_path = os.path.join(os.y.root_path1, "static", "up_files")
    os.y.config = conf
    # os.y.ydata = load_json()
    os.y.app = app
    os.y.y = []  # 用于验证判断
    static_folder = os.path.join(os.y.root_path1, "static")
    os.y.static_folder = static_folder
    key_file = Path("/run/secrets/myend_flask_session_key")
    # Keep the mounted signing key mandatory in the deployed container.
    session_key = key_file.read_bytes() if key_file.exists() or Path("/.dockerenv").exists() else os.urandom(32)
    if len(session_key) != 32:
        raise RuntimeError("The Flask session signing key must contain 32 bytes.")
    app.secret_key = session_key
    app.config.update(SECRET_KEY_FALLBACKS=[], SESSION_COOKIE_SAMESITE="Lax",
                      SESSION_COOKIE_SECURE=key_file.exists())
    app.register_blueprint(home)

    # 注册api  # 其实可以街道方法中
    for router in routers:
        if isinstance(router, Blueprint):
            app.register_blueprint(router)

    login_manager = LoginManager()
    login_manager.init_app(app)

    @login_manager.user_loader
    def user_loader(name):
        account = get_one_user(name)
        if not account or account.get("is_ban"):
            return None
        user = User()
        user.id = name
        user.key = account["id"]
        user.admin = account.get("user_type") == 1
        user.drive_access = account.get("user_type") in (None, 1)
        return user

    # 注册过滤器
    WebFunc(app)
    return app
