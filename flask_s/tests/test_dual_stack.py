import http.client
import os
import socket
import threading
import unittest
from unittest.mock import patch

from utils import server


def _simple_app(environ, start_response):
    start_response("200 OK", [("Content-Type", "text/plain")])
    return [b"ok"]


class DualStackServerTests(unittest.TestCase):
    def test_default_host_prefers_dual_stack(self):
        with patch.dict(os.environ, {"HOST": ""}), patch.object(
            server, "ipv6_dual_stack_available", return_value=True
        ):
            self.assertEqual(server.resolve_bind_host(), server.DUAL_STACK_HOST)

    def test_default_host_falls_back_without_ipv6(self):
        with patch.dict(os.environ, {"HOST": ""}), patch.object(
            server, "ipv6_dual_stack_available", return_value=False
        ):
            self.assertEqual(server.resolve_bind_host(), server.IPV4_HOST)

    def test_explicit_ipv4_host_is_preserved(self):
        with patch.dict(os.environ, {"HOST": "0.0.0.0"}):
            wsgi, host = server.create_server(_simple_app, port=0)
            self.addCleanup(wsgi.server_close)
            self.assertEqual(host, "0.0.0.0")
            self.assertEqual(wsgi.address_family, socket.AF_INET)

    def test_explicit_ipv6_host_falls_back_when_unavailable(self):
        with patch.dict(os.environ, {"HOST": "::"}), patch.object(
            server, "ipv6_dual_stack_available", return_value=False
        ):
            self.assertEqual(server.resolve_bind_host(), server.IPV4_HOST)

    @unittest.skipUnless(server.ipv6_dual_stack_available(), "IPv6 dual-stack not available")
    def test_server_accepts_both_ipv4_and_ipv6(self):
        wsgi, host = server.create_server(_simple_app, port=0)
        self.addCleanup(wsgi.server_close)
        self.assertEqual(host, server.DUAL_STACK_HOST)
        thread = threading.Thread(target=wsgi.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(wsgi.shutdown)

        for address in ("127.0.0.1", "::1"):
            conn = http.client.HTTPConnection(address, wsgi.server_port, timeout=3)
            try:
                conn.request("GET", "/")
                response = conn.getresponse()
                self.assertEqual(response.status, 200)
                self.assertEqual(response.read(), b"ok")
            finally:
                conn.close()


if __name__ == "__main__":
    unittest.main()
