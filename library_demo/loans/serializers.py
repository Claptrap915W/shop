"""
練習：LoanCheckoutSerializer 對應 shop P5 Checkout —— 快照欄位、409 vs 400。
WORKED：LoanSerializer 是借閱紀錄的唯讀輸出。

（ReservationSerializer 已搬到 shelf/serializers.py，因為書架暫存現在是
session-based，不是這個 app 的 DB model。）
"""

from rest_framework import serializers

from .models import Loan
from .services import CopyNotAvailable, borrow_copy  # noqa: F401  給練習用


class LoanSerializer(serializers.ModelSerializer):
    """WORKED：借閱紀錄的唯讀輸出，只回快照欄位，不現場 join 書名。"""

    class Meta:
        model = Loan
        fields = [
            "loan_no",
            "book_title_snapshot",
            "book_author_snapshot",
            "status",
            "borrowed_at",
            "returned_at",
        ]
        read_only_fields = fields


class LoanCheckoutSerializer(serializers.Serializer):
    """
    練習。輸入：copy_id。

    契約：
    - 成功 → 201，回 loan_no ＋ book_title_snapshot
    - 該副本已經借出 → 409（不是 400 —— 回頭看 shop checklist 為什麼
      「填錯了」跟「沒貨了」要用不同狀態碼）
    - copy_id 不存在 → 400

    提示：真正扣狀態、避免併發超借的邏輯不要自己重寫，呼叫
    loans/services.py::borrow_copy()，那裡已經示範過 select_for_update。
    你要做的是：呼叫它、接住 CopyNotAvailable、寫快照欄位、產生 loan_no。
    """

    copy_id = serializers.IntegerField()

    def create(self, validated_data):
        # TODO(P5 對應)：呼叫 borrow_copy()，接住 CopyNotAvailable 不要在這裡接，
        # 讓它往上抛到 view 層處理。成功後建立 Loan（member 從
        # self.context["request"].user 取得，快照欄位從 copy.book 讀，
        # loan_no 可以用 f"L-{loan.pk:06d}" ——但你要先 save 一次才有 pk，
        # 這裡有一個先後順序的小陷阱，自己想一下怎麼繞過去）。
        raise NotImplementedError("完成 LoanCheckoutSerializer.create()")
