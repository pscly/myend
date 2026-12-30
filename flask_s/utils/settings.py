"""Resolve service settings without embedding values in the source tree."""
import os


def setting(name):
    value = os.getenv(name) or os.y.data2.get(name)
    return str(value) if value is not None and str(value).strip() else ""
