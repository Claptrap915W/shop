"""
練習：CheckoutView、MyLoanListView、MyLoanDetailView 對應 shop P5 Checkout。

（ShelfListView／ReserveView 已搬到 shelf/api_views.py。）
"""

from rest_framework import status
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import LoanCheckoutSerializer, LoanSerializer
from .services import CopyNotAvailable


class CheckoutView(APIView):
    """
    練習。POST {copy_id} → 201 或 409，body 用 LoanCheckoutSerializer。

    這裡你只需要接資料、呼叫 serializer.save()、把 CopyNotAvailable
    轉成 409 —— 借出邏輯已經在 services.borrow_copy() 跟
    LoanCheckoutSerializer.create()（也是你的練習）裡。
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LoanCheckoutSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        try:
            # TODO(P5 對應)： loan = serializer.save()，成功回 201 ＋ LoanSerializer(loan).data
            raise NotImplementedError
        except CopyNotAvailable:
            return Response({"detail": "此副本已被借出"}, status=status.HTTP_409_CONFLICT)


class MyLoanListView(ListAPIView):
    """
    練習（對應 shop GET /api/v1/orders/）：只回目前登入會員自己的借閱紀錄。

    提示：get_queryset 要用 self.request.user 過濾，不是回全部 Loan。
    """

    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        raise NotImplementedError("完成 MyLoanListView.get_queryset()")


class MyLoanDetailView(RetrieveAPIView):
    """
    練習（對應 shop GET /api/v1/orders/{order_no}/）：換一個 loan_no 就能看到
    別人的借閱紀錄，是常見的越權漏洞。get_queryset 要同時過濾 user 跟 lookup。
    """

    serializer_class = LoanSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "loan_no"

    def get_queryset(self):
        raise NotImplementedError("完成 MyLoanDetailView.get_queryset()（只回自己的）")
