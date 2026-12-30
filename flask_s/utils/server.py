"""Bind once and hand the same verified listener to Werkzeug or Gunicorn."""
import errno
import http.client
import ipaddress
import os
import socket
import sys

CONTAINER_PORT = 31001


def _dual_listener(port):
    listener = socket.create_server(("::", port), family=socket.AF_INET6, dualstack_ipv6=True)
    try:
        if listener.getsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY):
            raise OSError(errno.ENOPROTOOPT, "IPv6 socket does not accept IPv4")
    except Exception:
        listener.close()
        raise
    return listener


def listen(port, host=None):
    """Only an unset HOST allows automatic fallback to the IPv4 wildcard."""
    value = os.environ.get("HOST", "") if host is None else host
    if value:
        address = ipaddress.ip_address(value)
        if address.version == 6 and address.is_unspecified:
            return _dual_listener(port)
        family = socket.AF_INET6 if address.version == 6 else socket.AF_INET
        return socket.create_server((str(address), port), family=family)

    try:
        return _dual_listener(port)
    except (OSError, ValueError) as exc:
        # create_server raises ValueError for unavailable dual-stack support.
        # A port conflict or denied bind must not silently change the listener.
        if isinstance(exc, OSError) and exc.errno not in (
            errno.EAFNOSUPPORT, errno.EPROTONOSUPPORT, errno.ENOPROTOOPT,
            errno.EOPNOTSUPP, errno.EADDRNOTAVAIL, errno.EINVAL,
        ):
            raise
        print("Dual stack unavailable, listening on IPv4 only.", file=sys.stderr)
        return socket.create_server(("0.0.0.0", port))


def create_server(app, port, host=None):
    from werkzeug.serving import make_server

    with listen(port, host) as listener:
        address, port = listener.getsockname()[:2]
        return make_server(address, port, app, threaded=True, fd=listener.fileno())


def run_gunicorn(port=CONTAINER_PORT):
    with listen(port) as listener:
        listener.set_inheritable(True)
        os.execvp("gunicorn", ["gunicorn", "--bind", f"fd://{listener.fileno()}", "app:app"])


def healthcheck():
    """Use the configured address, including IPv6-only loopback, without HTTP proxies."""
    host = ipaddress.ip_address(os.environ.get("HOST") or "127.0.0.1")
    address = "127.0.0.1" if host.is_unspecified else str(host)
    conn = http.client.HTTPConnection(address, CONTAINER_PORT, timeout=5)
    try:
        conn.request("GET", "/")
        if conn.getresponse().status != 200:
            raise SystemExit(1)
    finally:
        conn.close()


if __name__ == "__main__":
    run_gunicorn()
