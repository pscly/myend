#!/bin/sh
# Bind IPv4 + IPv6 by default; fall back to IPv4 when IPv6 is unavailable.
set -e
PORT="${PORT:-31001}"
HOST="${HOST:-::}"
case "$HOST" in
  *:*)
    if python -c "import socket; s=socket.socket(socket.AF_INET6, socket.SOCK_STREAM); s.bind(('::', 0)); s.close()" >/dev/null 2>&1; then
      bind="[::]:${PORT}"
    else
      echo "IPv6 dual-stack unavailable; binding 0.0.0.0:${PORT}" >&2
      bind="0.0.0.0:${PORT}"
    fi
    ;;
  *)
    bind="${HOST}:${PORT}"
    ;;
esac
exec gunicorn --bind "$bind" app:app
