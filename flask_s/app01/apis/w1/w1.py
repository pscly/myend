"""企业微信应用消息。"""
import json
from datetime import datetime

import requests
from flask import Blueprint, jsonify, request

from app01 import myfuncs
from utils.settings import setting

service_name = "w1"
bp = Blueprint(service_name, __name__, url_prefix=f"/{service_name}")
API = "https://qyapi.weixin.qq.com/cgi-bin"


@bp.route("/", methods=["POST", "GET"])
def send_message():
    corp = setting("WECOM_CORP_ID")
    secret = setting("WECOM_CORP_SECRET")
    recipient = setting("WECOM_TO_USER")
    agent = setting("WECOM_AGENT_ID")
    if not (corp and secret and recipient and agent.isdecimal()):
        return jsonify(message="企业微信未配置"), 503

    datas = request.get_json(silent=True) or myfuncs.get_datas(request)
    data = datas.get("data", {})
    content = data.get("content") or data
    content = f"# {data.get('bt')}\n\n{content}\n\n---\n\n> {datetime.now():%Y-%m-%d %H:%M:%S}"
    try:
        agent_id = int(datas.get("jqrid") or agent)
    except (TypeError, ValueError):
        agent_id = int(agent)
        content += "\n\n 你提供了一个错误的jqrid，现在用的是默认jqrid"

    try:
        response = requests.get(
            f"{API}/gettoken", params={"corpid": corp, "corpsecret": secret},
            timeout=10, allow_redirects=False,
        )
        response.raise_for_status()
        token = response.json().get("access_token")
        if not token:
            return jsonify(message="企业微信授权失败"), 502
        payload = {
            "touser": recipient, "msgtype": "text", "agentid": agent_id,
            "text": {"content": content}, "enable_duplicate_check": 0,
            "duplicate_check_interval": 1800,
        }
        result = requests.post(
            f"{API}/message/send", params={"access_token": token},
            json=payload, timeout=10, allow_redirects=False,
        )
        result.raise_for_status()
        code = result.json().get("errcode")
    except (requests.RequestException, ValueError, AttributeError):
        return jsonify(message="企业微信请求失败"), 502
    if code != 0:
        return jsonify(message="企业微信发送失败"), 502
    return jsonify({
        "message": "已经尝试发送消息了", "消息内容是": content,
        "返回内容是": json.dumps({"errcode": code}),
    }), 200
