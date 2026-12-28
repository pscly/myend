"""An immutable time entry can be added once or deleted. A tombstone blocks stale replays."""

from contextlib import closing
from uuid import UUID
from .store import connect
import json
import re
from flask import Blueprint, abort, jsonify, request
from flask_login import current_user, login_required

bp = Blueprint("journal", __name__)


def list_records(db, owner):
    entries = db.execute(
        "SELECT body FROM journal WHERE owner=? AND body IS NOT NULL ORDER BY moment DESC",
        (owner,),
    )
    return [json.loads(row[0]) for row in entries]


def validate(item):
    if not isinstance(item, dict) or len(json.dumps(item)) > 6000:
        abort(422)
    if type(item.get("ms")) is not int or not 0 < item["ms"] < 10**14:
        abort(422)
    if type(item.get("lon")) not in (float, int) or not -180 <= item["lon"] <= 180:
        abort(422)
    if item.get("rule") not in ("midnight", "zi"):
        abort(422)
    for field in ("civil", "civilDay", "solarTime", "solarDay", "longitude", "city"):
        if not isinstance(item.get(field), str) or len(item[field]) > 80:
            abort(422)
    pairs = item.get("pillars")
    if (
        not isinstance(pairs, list)
        or len(pairs) != 4
        or any(
            not isinstance(p, str)
            or not re.fullmatch("[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]", p)
            for p in pairs
        )
    ):
        abort(422)


@bp.route("/api/records", methods=["GET", "POST"])
@login_required
def records():
    owner = current_user.key
    with closing(connect()) as db, db:
        if request.method == "POST":
            ops = request.get_json()
            if not isinstance(ops, list) or len(ops) > 2000:
                abort(422)
            db.execute("BEGIN IMMEDIATE")
            for op in ops:
                try:
                    key = str(UUID(op["id"]))
                except (KeyError, TypeError, ValueError, AttributeError):
                    abort(422)
                if op.get("deleted") is True:
                    db.execute(
                        """INSERT INTO journal VALUES(?,?,0,NULL)
                       ON CONFLICT(owner,id) DO UPDATE SET body=NULL""",
                        (owner, key),
                    )
                else:
                    validate(op)
                    db.execute(
                        "INSERT OR IGNORE INTO journal VALUES(?,?,?,?)",
                        (
                            owner,
                            key,
                            op["ms"],
                            json.dumps(op, ensure_ascii=False, allow_nan=False),
                        ),
                    )
        return jsonify(list_records(db, owner))
