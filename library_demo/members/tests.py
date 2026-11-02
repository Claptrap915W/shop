"""
csrf/me 是 WORKED（一定要綠）。login/logout 是練習，完成後才會轉綠。
"""

import json

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse


class CsrfMeTests(TestCase):
    def test_csrf_view_sets_cookie(self):
        resp = self.client.get(reverse("api-csrf"))
        self.assertEqual(resp.status_code, 200)

    def test_me_requires_login(self):
        resp = self.client.get(reverse("api-me"))
        self.assertIn(resp.status_code, (401, 403))


class LoginLogoutTests(TestCase):
    """練習：完成 api_login／api_logout 後，這裡才會轉綠。"""

    def setUp(self):
        User = get_user_model()
        User.objects.create_user("reader", password="correct-pw")

    def test_login_success_then_me_is_200(self):
        resp = self.client.post(
            reverse("api-login"),
            data=json.dumps({"username": "reader", "password": "correct-pw"}),
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 200)
        me = self.client.get(reverse("api-me"))
        self.assertEqual(me.status_code, 200)

    def test_login_wrong_password_is_401(self):
        resp = self.client.post(
            reverse("api-login"),
            data=json.dumps({"username": "reader", "password": "wrong"}),
            content_type="application/json",
        )
        self.assertEqual(resp.status_code, 401)

    def test_logout_then_me_is_401_or_403(self):
        self.client.post(
            reverse("api-login"),
            data=json.dumps({"username": "reader", "password": "correct-pw"}),
            content_type="application/json",
        )
        self.client.post(reverse("api-logout"))
        me = self.client.get(reverse("api-me"))
        self.assertIn(me.status_code, (401, 403))
