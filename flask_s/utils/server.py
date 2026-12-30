"""Dual-stack (IPv4 + IPv6) WSGI server helpers.

The service used to bind 0.0.0.0 unconditionally, which rejected IPv6 clients.
Binding an IPv6 wildcard socket accepts both IPv6 and IPv4-mapped IPv4
connections on systems with dual-stack networking enabled.
"""
import os
import socket
import sys

from werkzeug.serving import ThreadedWSGIServer

DUAL_STACK_HOST = "::"
IPV4_HOST = "0.0.0.0"
HOST_ENV = "HOST"


class DualStackWSGIServer(ThreadedWSGIServer):
    """IPv6 threaded WSGI server that also accepts IPv4-mapped connections."""

    def server_bind(self):
        if self.address_family == socket.AF_INET6:
            try:
                self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
            except OSError:
                # Windows uses dual-stack IPv6 sockets by default and rejects
                # IPV6_V6ONLY; keep the platform default in that case.
                pass
        super().server_bind()


def is_ipv6_host(host):
    return ":" in host


def ipv6_dual_stack_available():
    """Probe whether a dual-stack IPv6 wildcard socket can be bound."""
    if not socket.has_ipv6:
        return False
    try:
        with socket.socket(socket.AF_INET6, socket.SOCK_STREAM) as probe:
            try:
                probe.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
            except OSError:
                pass
            probe.bind((DUAL_STACK_HOST, 0))
        return True
    except OSError:
        return False


def resolve_bind_host(host=None):
    """Resolve the bind host, defaulting to dual-stack '::' when supported."""
    candidate = (host if host is not None else os.environ.get(HOST_ENV, "")).strip()
    if not candidate:
        return DUAL_STACK_HOST if ipv6_dual_stack_available() else IPV4_HOST
    if is_ipv6_host(candidate) and not ipv6_dual_stack_available():
        print(
            "IPv6 dual-stack is unavailable; falling back to 0.0.0.0.",
            file=sys.stderr,
        )
        return IPV4_HOST
    return candidate


def create_server(app, host=None, port=31001):
    """Create a threaded WSGI server and return (server, bound_host)."""
    bound_host = resolve_bind_host(host)
    server_class = DualStackWSGIServer if is_ipv6_host(bound_host) else ThreadedWSGIServer
    return server_class(bound_host, int(port), app), bound_host


def run_server(app, host=None, port=None):
    """Serve the app over both IPv4 and IPv6 unless explicitly restricted."""
    if port is None:
        port = app.config.get("PORT", 31001)
    server, bound_host = create_server(app, host=host, port=port)
    mode = "IPv4 + IPv6" if is_ipv6_host(bound_host) else "IPv4"
    print(f"Listening on {bound_host}:{server.server_port} ({mode})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
