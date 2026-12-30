from time import sleep

from flask import Blueprint, abort, request, jsonify, current_app, g
from app01 import myfuncs
from datetime import datetime
from entities import data_saves

service_name = 'end1'
bp = Blueprint(service_name, __name__, url_prefix='/end1')

# /end1/

@bp.route('/', methods=('GET', 'POST'))
def index():
    """
    1.拿到header中的参数，判断
    2. 将ip地址写入数据

    """
    header = request.headers
    data = myfuncs.get_datas(request)
    if header.environ.get('is_y') not in [1, '1']:
        data['is_y'] = 0
        print('非1', data.ip)
        return jsonify(data)

    if request.json:
        data |= request.json

    # 写入数据库
    data_saves.save_data(datas, 1, service_name)
    print(f'拿到ip了，ip是{data.ip}')
    return jsonify(data)


@bp.get('/delay')
def delay():
    """模拟慢请求，仅在显式启用时占用当前工作线程。"""
    if not current_app.config.get('END1_DELAY_ENABLED', False):
        abort(404)

    seconds = request.args.get('seconds', type=int)
    if seconds is None or not 0 <= seconds <= 5:
        return jsonify(error='seconds 必须是 0 到 5 之间的整数'), 400

    sleep(seconds)
    response = jsonify(seconds=seconds)
    response.cache_control.no_store = True
    return response
