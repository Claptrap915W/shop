"""
WORKED：併發安全扣「可借」狀態的示範（對應 shop checklist 的超賣防護 /
select_for_update）。對應 shop 的 orders/services.py。

情境：兩個人同時对同一個 BookCopy 按下「借閱」，如果只是
`if copy.is_available: copy.is_available = False; copy.save()`，
兩個 request 都可能讀到 is_available=True，兩個人都以為自己借到了。

這裡示範用 select_for_update() 把「讀」跟「改」鎖在同一個交易裡，
第二個 request 會排隊等第一個 commit，讀到的就是已經是 False。

loans/api_views.py::CheckoutView 與 serializers.py::LoanCheckoutSerializer
都要直接呼叫這個函式，不要自己重寫一遭扭扣狀態的邏輯。
"""

from django.db import transaction

from catalog.models import BookCopy


class CopyNotAvailable(Exception):
    pass


@transaction.atomic
def borrow_copy(copy_id: int) -> BookCopy:
    copy = BookCopy.objects.select_for_update().get(pk=copy_id)
    if not copy.is_available:
        raise CopyNotAvailable(copy_id)
    copy.is_available = False
    copy.save(update_fields=["is_available"])
    return copy
