"""
Loan（對應 shop 的 Order，已簡化：一次借閱只對應一個副本，
相當於 shop 的 Order 只有一筆 OrderItem）。

快照欄位（book_title_snapshot／book_author_snapshot）對應 shop checklist
P0 決定「訂單讀快照，不現場 join 活商品名」——書名之後改了，
這張借閱紀錄的文字不能跟著変。

注意：原本這裡還有一個 Reservation model（書架暫存），已經移除。
理由：shop 的 carts/models.py 是空檔——購物車 100% 存在 session，不建表。
書架暫存的對應版本現在在 shelf/shelf.py（session-based），不是 DB model。
如果你想練習「把暫存清单也持久化」，那是 P6 schema 還債的練習，
屆時再回來這裡新增一個 ShelfEntry model。
"""

from django.conf import settings
from django.db import models

from catalog.models import BookCopy


class Loan(models.Model):
    STATUS_CHOICES = [("BORROWED", "借出中"), ("RETURNED", "已歸還")]

    member = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="loans"
    )
    copy = models.ForeignKey(BookCopy, on_delete=models.PROTECT, related_name="loans")
    book_title_snapshot = models.CharField(max_length=200)
    book_author_snapshot = models.CharField(max_length=120)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="BORROWED")
    loan_no = models.CharField(max_length=20, unique=True)
    borrowed_at = models.DateTimeField(auto_now_add=True)
    returned_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-borrowed_at"]

    def __str__(self):
        return f"{self.loan_no} — {self.book_title_snapshot}"
