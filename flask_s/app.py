# coding: utf-8
# START-DATE: 2021-08-07 23:58
# END-DATE:
#
import os
from utils import factory
from utils import core
from addict import Dict
from utils import send_email
import time
import threading

# 读取配置
os.y = Dict()
mode = os.environ.get("MODE") or "DEVELOPMENT"
mode = mode.upper()
os.y.data2 = Dict(
    core.load_config_yaml("y_data.yaml", mode=mode, err=0)
    or {"E_USER": "", "E_PWD": "", "E_HOST": ""}
)  # {'E_USER':'','E_PWD':'','E_HOST':''}
app = factory.create_app()

if __name__ == "__main__":
    from utils.server import create_server

    port = app.config.get("PORT", 31001)
    threading.Thread(
        target=send_email.send_email,
        args=(
            {
                "time": time.strftime("%Y-%m-%d %X"),
                "data": "server_myend_runing",
                "server": os.environ.get("NODETYPE"),
            },
        ),
    ).start()
    with create_server(app, int(port)) as server:
        print(f"Listening on {server.server_address}", flush=True)
        server.serve_forever()
