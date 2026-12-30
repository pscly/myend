"""发送钉钉消息。"""
import json
import re
from datetime import datetime
from functools import lru_cache

import requests
from dingtalkchatbot.chatbot import DingtalkChatbot
from flask import Blueprint, jsonify, request

from app01 import myfuncs
from utils.settings import setting


service_name = "d1"
bp = Blueprint(service_name, __name__, url_prefix=f"/{service_name}")


@lru_cache(maxsize=1)
def _bot(webhook, secret):
    # Reuse the SDK rate limiter until the configured credentials change.
    return DingtalkChatbot(webhook, secret=secret)


def deliver(title, content):
    webhook = setting("DINGTALK_WEBHOOK")
    secret = setting("DINGTALK_SECRET")
    if not (webhook.startswith("https://oapi.dingtalk.com/robot/send?") and secret.startswith("SEC")):
        return jsonify(message="钉钉服务未配置"), 503
    try:
        bot = _bot(webhook, secret)
        result = bot.send_markdown(title=title, text=content)
    except requests.RequestException:
        return jsonify(message="钉钉请求失败"), 502
    if not isinstance(result, dict) or result.get("errcode") != 0:
        return jsonify(message="钉钉发送失败"), 502
    return jsonify({"message": "已经尝试发送消息了", "消息内容是": content, "标题是": title}), 200


@bp.route("/", methods=["POST", "GET"])
@bp.route("", methods=["POST", "GET"])
def send_message():
    """
    发送消息到钉钉群的接口

    此接口接收POST或GET请求，用于发送消息到指定的钉钉群。

    请求参数:
    - bt (str, 可选): 消息标题
    - content (str 或 dict): 消息内容

    返回:
    - JSON对象:
        - message (str): 操作结果描述
        - 消息内容是 (str): 发送的消息内容
        - 标题是 (str): 发送的消息标题

    使用方法:
    1. 如果提供了 'bt' (标题)，将使用markdown格式发送消息，标题为 'bt'，内容为 'content'
    2. 如果没有提供 'bt'，将把整个请求数据作为JSON发送，标题默认为 "无标题的消息(json)"

    注意:
    - 本接口使用了钉钉机器人API，确保 webhook 和 secret 已正确配置
    - 消息发送是同步的，可能会影响接口响应时间
    """


    datas = request.get_json(silent=True)
    if not datas:
        datas = myfuncs.get_datas(request)

    bt = datas.get('data', {}).get('bt')
    content = datas.get('data', {}).get('content') or datas.get('data', {})

    content = f"# {bt}\n\n{content}\n\n---\n\n> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

    if not bt:
        send_data = f"""
# 消息(no 标题)
```json
{json.dumps(datas, ensure_ascii=False, indent=4)}
```
"""
        bt = "无标题的消息(json)"
        content = send_data
    return deliver(bt, content)


@bp.route("/wifi", methods=["POST", "GET"])
def send_message_wifi():
    """

        这个专门用于wifi推送的
        发送消息到钉钉群的接口

        此接口接收POST或GET请求，用于发送消息到指定的钉钉群。

        请求参数:
        - bt (str, 可选): 消息标题
        - content (str 或 dict): 消息内容

        返回:
        - JSON对象:
            - message (str): 操作结果描述
            - 消息内容是 (str): 发送的消息内容
            - 标题是 (str): 发送的消息标题

        使用方法:
        1. 如果提供了 'bt' (标题)，将使用markdown格式发送消息，标题为 'bt'，内容为 'content'
        2. 如果没有提供 'bt'，将把整个请求数据作为JSON发送，标题默认为 "无标题的消息(json)"

        注意:
        - 本接口使用了钉钉机器人API，确保 webhook 和 secret 已正确配置
        - 消息发送是同步的，可能会影响接口响应时间
    """


    datas = myfuncs.get_datas(request)
    bt = datas.get('data', {}).get('bt')
    content = datas.get('data', {}).get('content') or datas.get('data', {})
    if request.is_json and request.get_json(silent=True) and request.json.get('content'):
        content = request.json.get('content')

    content = f"# {bt}\n\n{content}\n\n---\n\n> {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}"

    """
    通过正则修改

    <b>内容1</b>
     - 设备1
     - 设备2
    ----
    <b>内容2</b>
        - 设备3
        - 设备4

    改为

    - 内容1
        - 设备1
        - 设备2
    - 内容2
        - 设备3
        - 设备4
    """
    content = re.sub(r"<b>(.*?)</b>", r"- \1", content)
    content = re.sub(r"----", "", content)

    content = re.sub(r"(IP 地址.*?)", r"- \1", content)
    content = re.sub(r"(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})\s+(\d+天\d+小时)\s+(\w+)", r"- \1, \2, \3", content)


    if not bt:
        send_data = f"""
# 消息(no 标题)
```json
{json.dumps(datas, ensure_ascii=False, indent=4)}
```
"""
        bt = "无标题的消息(json)"
        content = send_data
    return deliver(bt, content)
