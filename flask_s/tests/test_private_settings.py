"""Isolated regression checks. No real credentials or external service calls."""
import hashlib
import os
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

import requests

from app import app
from entities.mymongo import MyMongo1
from utils.factory import load_conf
from app01.apis.d1.d1 import _bot


class PrivateSettingsTests(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self.enterContext(patch.dict(os.environ, {}, clear=True))
        self.enterContext(patch.dict(os.y.data2, {}, clear=True))
        self.get = self.enterContext(patch("requests.get"))
        self.post = self.enterContext(patch("requests.post"))

    def test_no_config_no_request(self):
        for url in ("/pays/?money=1&p_type=1", "/w1/", "/d1/", "/d1/wifi?bt=test"):
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 503)
        self.get.assert_not_called()
        self.post.assert_not_called()

    def test_only_signature_sent_to_payment_gateway(self):
        os.y.data2.update(PAY_URL="https://gateway.invalid", PAY_PID="test-id",
                          SERVER_URL="https://shop.invalid", PAY_KEY="prior")
        os.environ["PAY_KEY"] = "fixture&only"
        self.get.return_value.status_code = 200
        self.get.return_value.json.return_value = {"orderid": "test"}
        reply = self.client.get("/pays/?money=1&p_type=1")
        self.assertEqual(reply.status_code, 302)
        self.get.assert_called_once()
        url = self.get.call_args.args[0]
        params = parse_qs(urlsplit(url).query)
        self.assertEqual(params["pid"], ["test-id"])
        self.assertNotIn("key", params)
        self.assertNotIn("fixture", url)
        self.assertNotIn("prior", url)
        signature = params.pop("sign")[0]
        self.assertEqual(params.pop("sign_type"), ["MD5"])
        message = "&".join(f"{k}={params[k][0]}" for k in sorted(params))
        self.assertEqual(signature, hashlib.md5((message + os.environ["PAY_KEY"]).encode()).hexdigest())
        self.assertTrue(self.get.call_args.kwargs.get("verify", True))

    def test_dingtalk_sends_signed_requests(self):
        self.addCleanup(_bot.cache_clear)
        os.environ.update(DINGTALK_WEBHOOK="https://oapi.dingtalk.com/robot/send?access_token=fixture",
                          DINGTALK_SECRET="SEC" + "fixture")
        self.post.return_value.json.return_value = {"errcode": 0}
        for url in ("/d1/", "/d1/wifi"):
            response = self.client.get(url, query_string={"bt": "test", "content": "hello"})
            self.assertEqual(response.status_code, 200)
            params = parse_qs(urlsplit(self.post.call_args.args[0]).query)
            self.assertIn("sign", params)
            self.assertIn("timestamp", params)
            self.assertNotIn(b"fixture", response.data)
        self.assertEqual(self.post.call_count, 2)

    def test_wecom_uses_config_and_does_not_echo_tokens(self):
        os.environ.update(WECOM_CORP_ID="tenant", WECOM_CORP_SECRET="fixture",
                          WECOM_AGENT_ID="123", WECOM_TO_USER="demo")
        self.get.return_value.json.return_value = {"access_token": "temporary"}
        self.post.return_value.json.return_value = {"errcode": 0, "unexpected": "temporary"}
        reply = self.client.post("/w1/", json={"data": {"content": "hello"}})
        self.assertEqual(reply.status_code, 200)
        self.assertEqual(self.get.call_args.kwargs["params"]["corpsecret"], "fixture")
        self.assertEqual(self.post.call_args.kwargs["json"]["touser"], "demo")
        self.assertEqual(self.post.call_args.kwargs["json"]["agentid"], 123)
        self.assertEqual(self.post.call_args.kwargs["params"]["access_token"], "temporary")
        self.assertNotIn(b"temporary", reply.data)
        self.assertNotIn(b"fixture", reply.data)
        self.get.side_effect = requests.ConnectionError("fixture")
        failure = self.client.get("/w1/")
        self.assertEqual(failure.status_code, 502)
        self.assertNotIn(b"fixture", failure.data)
        self.post.assert_called_once()

    @patch("entities.mymongo.MongoClient")
    def test_database_and_drive_fail_closed(self, mongo):
        for mode in ("development", "production"):
            with patch.dict(os.y.config, load_conf(mode), clear=True):
                self.assertFalse(os.y.config["SQLALCHEMY_DATABASE_URI"])
                with self.assertRaises(RuntimeError):
                    MyMongo1()
                for url in ("/files2/", "/files2/?pwd=", "/files2/?pwd=guess"):
                    self.assertEqual(self.client.get(url).status_code, 302)
        mongo.assert_not_called()
        os.environ.update(MONGODB_USER="demo", MONGODB_PWD="a/b@c:#", FILES2_PWD="drive-test")
        with patch.dict(os.y.config, load_conf("production"), clear=True):
            MyMongo1()
            self.assertEqual(os.y.config["FILES2_PWD"], "drive-test")
        self.assertEqual(mongo.call_args.kwargs["username"], "demo")
        self.assertEqual(mongo.call_args.kwargs["password"], "a/b@c:#")
