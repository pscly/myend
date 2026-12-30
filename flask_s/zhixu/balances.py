"""Server-controlled provider registry. Never accept a URL from a module or follow redirects."""
from contextlib import closing
from datetime import datetime, timedelta, timezone, date
from decimal import Decimal, InvalidOperation
import json
import re
import time
import requests
from . import module_store as store
from .store import connect

CST = timezone(timedelta(hours=8))
PROVIDERS = {
    "deepseek": ("DeepSeek", "https://api.deepseek.com/user/balance", "deepseek"),
}


def providers():
    registry = PROVIDERS.copy()
    path = store.directory() / "sub2api.json"
    if path.exists():
        for slug, config in json.loads(path.read_text()).items():
            host = config["host"]
            label = config.get("name", host)
            kind = config.get("kind", "sub2api")
            if (kind not in ("sub2api", "credits")
                    or not re.fullmatch("[a-z][a-z0-9_-]{0,31}", slug) or slug in (*registry, "html")
                    or not re.fullmatch(r"[A-Za-z0-9.-]+\.[a-zA-Z]{2,}", host)):
                raise ValueError("Invalid Sub2API registry")
            registry[slug] = (label, "https://" + host + "/v1/usage", kind)
    return registry


def number(value):
    try:
        amount = Decimal(str(value))
        if not amount.is_finite() or abs(amount) > 10**15 or amount.as_tuple().exponent < -24:
            raise ValueError
        return format(amount, "f")
    except (InvalidOperation, ValueError):
        raise store.Problem("余额格式异常") from None


def credit_usage(data):
    # Rolling windows overlap. Keep them as summaries on the single daily row.
    periods = data.get("periods")
    if data.get("timezone") != "Asia/Shanghai" or not isinstance(periods, dict):
        return {}
    windows = {}
    day = None
    for name, days in (("today", 1), ("last7d", 7), ("last30d", 30)):
        row = periods.get(name)
        if not isinstance(row, dict):
            continue
        try:
            end = date.fromisoformat(row["to"])
            if (row["days"] != days or date.fromisoformat(row["from"]) != end - timedelta(days=days-1)
                    or type(row["requests"]) is not int or row["requests"] < 0):
                continue
            cost = number(row["cost"])
        except (KeyError, TypeError, ValueError, OverflowError, store.Problem):
            continue
        if days == 1:
            day = end.isoformat()
            item = dict(cost=cost, requests=row["requests"], unit="Credits", windows=windows)
        elif end.isoformat() == day:
            windows[str(days)] = dict(cost=cost, requests=row["requests"])
    return {day: item} if day is not None else {}


def parse(kind, data):
    usage = {}
    if kind == "deepseek":
        rows = data["balance_infos"]
        balances = {r["currency"]: number(r["total_balance"]) for r in rows}
    elif kind == "credits":
        if data.get("unit") != "Credits" or data.get("remaining") is None:
            raise store.Problem("未识别的点数余额")
        return {"Credits": number(data["remaining"])}, credit_usage(data)
    else:
        if data.get("isValid") is False:
            raise store.Problem("密钥无效，请更新", 401)
        if data.get("balance") is None:
            raise store.Problem("该站未返回账户余额")
        unit = data["unit"]
        balances = {unit: number(data["balance"])}
        for row in (data.get("daily_usage") or [])[-90:]:
            if row.get("actual_cost") is not None:
                day = date.fromisoformat(row["date"]).isoformat()
                usage[day] = dict(cost=number(row["actual_cost"]), unit=unit,
                                  requests=int(row.get("requests", 0)))
    if not balances or set(balances) - {"CNY", "USD"}:
        raise store.Problem("未识别的余额币种")
    return balances, usage


def fetch(endpoint, token):
    _, url, kind = endpoint
    with requests.Session() as session:
        session.trust_env = False
        with session.get(url, headers={"Authorization": "Bearer " + token},
                         timeout=(4, 9), stream=True, allow_redirects=False) as r:
            if r.status_code in (401, 403):
                raise store.Problem("密钥被拒绝，已暂停，请更新密钥", 401)
            if r.status_code != 200:
                raise store.Problem(f"站点返回 HTTP {r.status_code}")
            body = r.raw.read(1048577, decode_content=True)
            if len(body) > 1048576:
                raise store.Problem("站点响应过大")
            return parse(kind, json.loads(body, parse_float=Decimal))


def refresh(owner, mid, automatic=False):
    now = int(time.time())
    with store.db(True) as c:
        row = store.owned(c, owner, mid)
        if row["provider"] == "html" or row["paused"]:
            raise store.Problem("请先检查站点密钥")
        if now - row["attempted"] < (900 if automatic else 60):
            if automatic:
                return
            raise store.Problem("查询间隔为一分钟，请稍后刷新", 429)
        c.execute("UPDATE modules SET attempted=? WHERE id=?", (now, mid))
    # No write lock during network I/O. Drop stale replies after deletion or key rotation.
    try:
        endpoint = providers()[row["provider"]]
        balances, daily = fetch(endpoint, store.reveal(row, endpoint[1]))
        when = datetime.now(CST)
        with store.db(True, owner) as c:
            if not current(c, row, now):
                return
            store.put(c, mid, "balance", when.date().isoformat(),
                      dict(at=int(when.timestamp()), values=balances))
            for day, item in daily.items():
                store.put(c, mid, "usage", day, item)
            c.execute("UPDATE modules SET error=NULL WHERE id=?", (mid,))
        return
    except Exception as exc:
        error = str(exc) if isinstance(exc, store.Problem) else "站点暂不可用或数据格式异常"
        pause = isinstance(exc, store.Problem) and exc.status == 401
    with store.db(True) as c:
        if current(c, row, now):
            c.execute("UPDATE modules SET error=?,paused=? WHERE id=?", (error, pause, mid))
    raise store.Problem(error, 502)


def current(c, row, now):
    return c.execute("SELECT 1 FROM modules WHERE id=? AND attempted=? AND secret=?",
                     (row["id"], now, row["secret"])).fetchone()


def collect():
    with closing(connect()) as users, store.db() as c:
        active = {r[0] for r in users.execute("SELECT id FROM users WHERE coalesce(is_ban,0)=0")}
        rows = c.execute("SELECT owner,id FROM modules WHERE secret IS NOT NULL AND paused=0").fetchall()
    failed = 0
    for owner, mid in rows:
        if owner in active:
            try:
                refresh(owner, mid, True)
            except store.Problem:
                failed += 1
    print(f"sites={len(rows)} errors={failed}", flush=True)
    return failed
