import yagmail
import os
import requests
from flask import g
import json
from addict import Dict


def send_email(body, email_data: dict = {}):
    if not isinstance(email_data, dict) or (email_data.get("E_USER", '') == ''):
        email_data = os.y.data2
        if os.y.data2.get("E_USER", '') == '':
            print("没配置EMAIL")
            return False
    yag = yagmail.SMTP(email_data.E_USER, email_data.E_PWD, host=email_data.E_HOST)
    send_data = ["user@example.invalid", "来自my_end,", body]

    try:
        yag.send(*send_data)
        return True
    except Exception as e:
        print(e)
        return False


if __name__ == "__main__":
    email_data = Dict(
        {"E_USER": "user@example.invalid", "E_PWD": "", "E_HOST": "smtp.163.com"}
    )  # {'E_USER':'','E_PWD':'','E_HOST':''}
    send_email("abc", email_data)
