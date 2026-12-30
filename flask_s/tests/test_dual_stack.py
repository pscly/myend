import errno
import http.client
import os
import socket
import threading
import unittest
from unittest.mock import Mock, patch

from utils import server


def application(environ, start_response):
    start_response("200 OK", [("Content-Type", "text/plain")])
    return [b"ok"]


class BindPolicyTests(unittest.TestCase):
    def test_ipv6_only_socket_is_closed_before_ipv4_fallback(self):
        ipv6, ipv4 = Mock(), Mock()
        ipv6.getsockopt.return_value = 1
        with patch.object(socket, "create_server", side_effect=[ipv6, ipv4]) as bind:
            self.assertIs(server.listen(31001, ""), ipv4)
        ipv6.getsockopt.assert_called_once_with(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY)
        ipv6.close.assert_called_once()
        self.assertEqual(bind.call_args.args[0], ("0.0.0.0", 31001))

    def test_auto_fallback_when_dual_stack_is_unavailable(self):
        for error in (ValueError(), OSError(errno.EAFNOSUPPORT, "no IPv6")):
            with self.subTest(error=error), patch.object(
                socket, "create_server", side_effect=[error, "ipv4"]
            ) as bind:
                self.assertEqual(server.listen(31001, ""), "ipv4")
                self.assertEqual(bind.call_args.args[0], ("0.0.0.0", 31001))

    def test_port_conflict_does_not_switch_family(self):
        with patch.object(socket, "create_server", side_effect=OSError(errno.EADDRINUSE, "busy")) as bind:
            with self.assertRaises(OSError):
                server.listen(31001, "")
            bind.assert_called_once()

    def test_explicit_address_is_never_widened(self):
        for host in ("::1", "2001:db8::1", "127.0.0.1", "::"):
            with self.subTest(host=host), patch.dict(os.environ, HOST=host), patch.object(
                socket, "create_server", side_effect=OSError(errno.EADDRNOTAVAIL, "unavailable")
            ) as bind:
                with self.assertRaises(OSError):
                    server.run_gunicorn()
                bind.assert_called_once()
                self.assertEqual(bind.call_args.args[0], (host, 31001))

    def test_invalid_host_fails_before_binding(self):
        with patch.object(socket, "create_server") as bind:
            for value in (" ", "not-an-ip", "[::1]:31001"):
                with self.assertRaises(ValueError):
                    server.listen(31001, value)
            bind.assert_not_called()

    def test_gunicorn_inherits_the_checked_socket(self):
        with patch.dict(os.environ, HOST="127.0.0.1"), patch.object(os, "execvp") as execute:
            def check_fd(command, args):
                self.assertEqual(command, "gunicorn")
                fd = int(args[2].removeprefix("fd://"))
                self.assertTrue(os.get_inheritable(fd))
                with socket.fromfd(fd, socket.AF_INET, socket.SOCK_STREAM) as inherited:
                    self.assertEqual(inherited.getsockname()[0], "127.0.0.1")

            execute.side_effect = check_fd
            server.run_gunicorn(port=0)
            execute.assert_called_once()

    def test_healthcheck_respects_explicit_ipv6(self):
        with patch.dict(os.environ, HOST="::1"), patch.object(http.client, "HTTPConnection") as connect:
            connect.return_value.getresponse.return_value.status = 200
            server.healthcheck()
            connect.assert_called_once_with("::1", 31001, timeout=5)


class ListenerTests(unittest.TestCase):
    def test_ipv4_loopback(self):
        with server.listen(0, "127.0.0.1") as listener:
            self.assertEqual(listener.getsockname()[0], "127.0.0.1")

    @unittest.skipUnless(socket.has_ipv6, "IPv6 unavailable")
    def test_ipv6_loopback(self):
        try:
            listener = server.listen(0, "::1")
        except OSError as exc:
            if exc.errno in (errno.EADDRNOTAVAIL, errno.EAFNOSUPPORT):
                self.skipTest("IPv6 loopback unavailable")
            raise
        with listener:
            self.assertEqual(listener.getsockname()[0], "::1")

    @unittest.skipUnless(socket.has_dualstack_ipv6(), "No dual-stack support")
    def test_werkzeug_accepts_both_protocols_on_one_port(self):
        with server.create_server(application, 0, host="") as wsgi:
            self.assertEqual(wsgi.socket.family, socket.AF_INET6)
            thread = threading.Thread(target=wsgi.serve_forever, daemon=True)
            thread.start()
            try:
                for host in ("127.0.0.1", "::1"):
                    conn = http.client.HTTPConnection(host, wsgi.port, timeout=3)
                    try:
                        conn.request("GET", "/")
                        response = conn.getresponse()
                        self.assertEqual((response.status, response.read()), (200, b"ok"))
                    finally:
                        conn.close()
            finally:
                wsgi.shutdown()
                thread.join(timeout=3)
