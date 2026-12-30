import yagmail
import os
import requests
from flask import g
import json
from addict import Dict


def send_email(body, email_data: dict = {}, email_addr: str = ""):
    if not isinstance(email_data, dict) or (email_data.get("E_USER", '') == ''):
        email_data = os.y.data2
        if os.y.data2.get("E_USER", '') == '':
            print("没配置EMAIL")
            return False
    yag = yagmail.SMTP(email_data.E_USER, email_data.E_PWD, host=email_data.E_HOST)
    recipient = os.getenv("E_TO") or email_data.get("E_TO") or email_data.get("E_USER")
    send_data = [recipient, "来自my_end,", body]
    if email_addr:
        send_data[0] = email_addr
    send_data[2] = json.dumps(send_data[2], ensure_ascii=False, indent=4)
    try:
        yag.send(*send_data)
        return True
    except Exception:
        print("邮件发送失败")
        return False
