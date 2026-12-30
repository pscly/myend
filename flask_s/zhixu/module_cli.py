"""Run as python -m zhixu.module_cli from the application directory."""
import argparse
from contextlib import closing
import json
import sys
from . import balances, modules, module_store
from .store import connect


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("command", choices=["install", "collect", "seed-owner"])
    cmd = parser.parse_args().command
    if cmd == "install":
        module_store.install()
    elif cmd == "collect":
        if balances.collect():
            sys.exit(1)
    else:
        with closing(connect()) as c:
            (owner,) = [r[0] for r in c.execute("""SELECT account FROM theme_owner JOIN users
                ON users.id=account WHERE user_type=1 AND is_ban=0""")]
        data = json.load(sys.stdin)
        for provider, key in data.items():
            with module_store.db() as c:
                if c.execute("SELECT 1 FROM modules WHERE owner=? AND provider=?", (owner, provider)).fetchone():
                    continue
            modules.save(owner, dict(provider=provider, token=key, title=balances.providers()[provider][0]))


if __name__ == "__main__":
    main()
