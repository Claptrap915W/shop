"""
測試護欄（對應 shop checklist P5.5 的精神：先把測試寫好，讓練習「不做完就是紅的」）。

GenreTests 全部應該已經是綠的（WORKED 範例）。
BookManagerTests／BookListViewTests 目前是紅的，你的練習做完後才會轉綠 ——
不要修改斷言本身。
"""

from django.test import TestCase
from django.urls import reverse

from .models import Book, BookCopy, Genre


class GenreTests(TestCase):
    """WORKED：這三個測試示範怎麼驗證樹狀＋白名单＋is_active。"""

    def setUp(self):
        self.root = Genre.objects.all_objects.create(name="小說", slug="fiction")
        Genre.objects.all_objects.create(name="奇幻", slug="fantasy", parent=self.root)
        Genre.objects.all_objects.create(
            name="已下架分類", slug="hidden", parent=self.root, is_active=False
        )

    def test_tree_shape_and_whitelist(self):
        resp = self.client.get(reverse("genre-list"))
        self.assertEqual(resp.status_code, 200)
        root = resp.json()[0]
        self.assertEqual(set(root.keys()), {"id", "name", "slug", "children"})

    def test_inactive_child_is_hidden(self):
        resp = self.client.get(reverse("genre-list"))
        child_names = {c["name"] for c in resp.json()[0]["children"]}
        self.assertNotIn("已下架分類", child_names)


class BookManagerTests(TestCase):
    """練習：完成 AvailableBookManager 後，這裡才會轉綠。"""

    def setUp(self):
        genre = Genre.objects.all_objects.create(name="小說", slug="fiction")
        Book.objects.create(genre=genre, title="上架書", slug="a", author="A")
        Book.objects.create(genre=genre, title="下架書", slug="b", author="B", is_active=False)

    def test_available_manager_hides_inactive(self):
        titles = list(Book.available.all().values_list("title", flat=True))
        self.assertEqual(titles, ["上架書"])

    def test_available_manager_prefetches_genre(self):
        with self.assertNumQueries(1):
            list(b.genre.name for b in Book.available.all())


class BookListViewTests(TestCase):
    """練習：完成 BookListView 後，這裡才會轉綠。"""

    def setUp(self):
        genre = Genre.objects.all_objects.create(name="小說", slug="fiction")
        Book.objects.create(genre=genre, title="哈比人", slug="hobbit", author="Tolkien")

    def test_response_is_paginated_object_not_bare_array(self):
        resp = self.client.get(reverse("book-list"))
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        self.assertEqual(set(body.keys()), {"count", "next", "previous", "results"})


class BookDetailViewTests(TestCase):
    """練習：完成 BookDetailView／BookDetailSerializer 後，這裡才會轉綠。"""

    def setUp(self):
        genre = Genre.objects.all_objects.create(name="小說", slug="fiction")
        self.book = Book.objects.create(genre=genre, title="哈比人", slug="hobbit", author="Tolkien")

    def test_detail_returns_copies_including_unavailable(self):
        BookCopy.objects.create(book=self.book, barcode="A1", is_available=True)
        BookCopy.objects.create(book=self.book, barcode="A2", is_available=False)

        resp = self.client.get(reverse("book-detail", args=["hobbit"]))
        self.assertEqual(resp.status_code, 200)
        copies = resp.json()["copies"]
        self.assertEqual(len(copies), 2)
        self.assertIn(False, [c["is_available"] for c in copies])

    def test_missing_slug_returns_404(self):
        resp = self.client.get(reverse("book-detail", args=["does-not-exist"]))
        self.assertEqual(resp.status_code, 404)
