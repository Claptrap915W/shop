"""WORKED：首頁能 200，不管有沒有書。"""

from django.test import TestCase
from django.urls import reverse


class IndexPageTests(TestCase):
    def test_index_returns_200(self):
        resp = self.client.get(reverse("pages:index"))
        self.assertEqual(resp.status_code, 200)
