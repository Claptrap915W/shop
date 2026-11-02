"""
自訂 QuerySet／Manager。

WORKED EXAMPLE（可以參考、可以拄概念，但 Book 的練習不可以直接複製貼上這一段）：
GenreQuerySet 示範「一個 manager 同時做兩件事」的模式 —— 過濾 is_active，
並且把子分類一次 prefetch 起來，這樣序列化樹狀結構時不會每個節點各發一次查詢。

对照 shop 專案 checklist P1.1／P1.2：
- P1.1（categories 樹）已經通關，這裡的 GenreQuerySet 就是它的示範版本。
- P1.2（products list 自訂 manager）還是 pending，對應下面的 AvailableBookManager，
  練習規格寫在 EXERCISES.md，這裡只留骨架。
"""

from django.db import models


class GenreQuerySet(models.QuerySet):
    """WORKED：只回上架分類，並把子分類一次帶出來，避免遞迴時 N+1。"""

    def active(self):
        return self.filter(is_active=True).prefetch_related("children")


class GenreManager(models.Manager):
    def get_queryset(self):
        return GenreQuerySet(self.model, using=self._db).active()


class AvailableBookManager(models.Manager):
    """
    練習（對應 shop checklist P1.2 的 Product.active）：

    這個 manager 出場時要同時做到兩件事——
    1. 只回 is_active=True 的書
    2. 用 select_related／prefetch_related 把 genre 與 copies 一次帶出來，
       避免序列化清單時对每一本書各發一次查詢（N+1）。

    提示：回頭看上面 GenreQuerySet.active() 的寫法，manager 疊 queryset
    的模式是一樣的，只是這裡多了 select_related('genre')。

    先讓 catalog/tests.py::BookManagerTests 轉綠，再進 BookListView。
    """

    def get_queryset(self):
        # TODO(P1.2 对應)：回傳只含上架書、且已 select_related('genre')／
        # prefetch_related('copies') 的 queryset。
        raise NotImplementedError("完成 AvailableBookManager.get_queryset()")
