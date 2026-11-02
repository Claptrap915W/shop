"""
測試護欄。LoanCheckoutFormTests 是 WORKED。CheckoutViewTests、
MyLoanListViewTests、MyLoanDetailViewTests 是練習，完成後才會轉綠。

（ShelfListViewTests／ReserveViewTests 已搬到 shelf/tests.py。）
"""

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse

from catalog.models import Book, BookCopy, Genre

from .forms import LoanCheckoutForm
from .models import Loan


def _make_copy(barcode="BC-001"):
    genre = Genre.objects.all_objects.create(name="小說", slug="fiction")
    book = Book.objects.create(genre=genre, title="哈比人", slug="hobbit", author="Tolkien")
    return BookCopy.objects.create(book=book, barcode=barcode)


class LoanCheckoutFormTests(TestCase):
    """WORKED：驗證邊界丟棄——回傳值裡不能有完整證件號碼。"""

    def test_get_checkout_data_only_returns_last4(self):
        form = LoanCheckoutForm(data={"member_id_number": "A123456789", "note": ""})
        self.assertTrue(form.is_valid())
        data = form.get_checkout_data()
        self.assertEqual(data["member_id_last4"], "6789")
        self.assertNotIn("A123456789", data.values())


class CheckoutViewTests(TestCase):
    """練習：完成 CheckoutView 與 LoanCheckoutSerializer 後，這裡才會轉綠。"""

    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user("reader", password="pw")
        self.client.force_login(self.user)

    def test_checkout_success_returns_201_with_snapshot(self):
        copy = _make_copy()
        resp = self.client.post(reverse("checkout"), {"copy_id": copy.id})
        self.assertEqual(resp.status_code, 201)
        self.assertIn("book_title_snapshot", resp.json())

    def test_checkout_already_borrowed_returns_409_not_400(self):
        copy = _make_copy()
        self.client.post(reverse("checkout"), {"copy_id": copy.id})
        resp = self.client.post(reverse("checkout"), {"copy_id": copy.id})
        self.assertEqual(resp.status_code, 409)


class MyLoanListViewTests(TestCase):
    """練習：完成 MyLoanListView.get_queryset() 後才會轉綠。"""

    def test_only_returns_own_loans(self):
        User = get_user_model()
        me = User.objects.create_user("me", password="pw")
        someone_else = User.objects.create_user("other", password="pw")
        copy_a = _make_copy("BC-A")
        copy_b = _make_copy("BC-B")
        Loan.objects.create(
            member=me, copy=copy_a, book_title_snapshot="A", book_author_snapshot="A", loan_no="L-000001"
        )
        Loan.objects.create(
            member=someone_else,
            copy=copy_b,
            book_title_snapshot="B",
            book_author_snapshot="B",
            loan_no="L-000002",
        )
        self.client.force_login(me)
        resp = self.client.get(reverse("my-loans"))
        self.assertEqual(resp.status_code, 200)
        body = resp.json()
        results = body["results"] if isinstance(body, dict) and "results" in body else body
        loan_nos = [item["loan_no"] for item in results]
        self.assertEqual(loan_nos, ["L-000001"])


class MyLoanDetailViewTests(TestCase):
    """練習：換別人的 loan_no 要 404，不能看到內容。"""

    def test_other_users_loan_is_404(self):
        User = get_user_model()
        me = User.objects.create_user("me2", password="pw")
        someone_else = User.objects.create_user("other2", password="pw")
        copy_b = _make_copy("BC-C")
        Loan.objects.create(
            member=someone_else,
            copy=copy_b,
            book_title_snapshot="B",
            book_author_snapshot="B",
            loan_no="L-000099",
        )
        self.client.force_login(me)
        resp = self.client.get(reverse("my-loan-detail", args=["L-000099"]))
        self.assertEqual(resp.status_code, 404)
