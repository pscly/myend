import yagmail
import os
# import requests
from flask import g

def send_email(body, email_data:dict={}):
    # key = 

    yag = yagmail.SMTP('user@example.invalid', '', host='smtp.163.com')
    # yag = yagmail.SMTP(email_data['addr'], email_data['key'], host='smtp.163.com')
    ip = ''
    try:
        yag.send('user@example.invalid', '来自my_end,', body)
        return True
    except Exception as e:
        print(e)
        return False


def get_ip():
    res1 = requests.get("pscly.cn:31001/md")



    

