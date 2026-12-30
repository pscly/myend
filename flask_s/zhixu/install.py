"""Run from flask_s. Optional one-time private import is read only from stdin."""
import argparse
import json
import sys
from .store import install, seed
from . import module_store

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--owner", nargs=2, metavar=("ID", "NAME"))
    args = parser.parse_args()
    if args.owner:
        from . import check
        data = json.load(sys.stdin)
        check(seed(data["links"]), True)
        install((int(args.owner[0]), args.owner[1]), data["links"], data["sites"])
    else:
        install()
    module_store.install()
