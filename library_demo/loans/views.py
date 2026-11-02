"""
練習：checkout、checkout_success、checkout_failed 對應 shop 的
orders/views.py（template 版本，與 api_views.py 的 CheckoutView 並存）。

契約：
- GET /loans/checkout/<copy_id>/ → 顯示 LoanCheckoutForm
- POST 同網址 → 表單驗證通過就呼叫 services.borrow_copy()；
  CopyNotAvailable 時要導向 checkout_failed，不能讓使用者看到 500
- 成功後導向 checkout_success/<loan_no>/

提示：這裡的 request.POST 資料要先過 LoanCheckoutForm，再呼叫
get_checkout_data()（回頭看 forms.py 為什麼要在這裡把資料邊界縮小）。
"""

from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render

from catalog.models import BookCopy

from .forms import LoanCheckoutForm
from .models import Loan
from .services import CopyNotAvailable, borrow_copy  # noqa: F401  給練習用


@login_required
def checkout(request, copy_id):
    copy = get_object_or_404(BookCopy, pk=copy_id)
    form = LoanCheckoutForm(request.POST or None)

    if request.method == "POST" and form.is_valid():
        # TODO(P5 對應)：
        # 1) checkout_data = form.get_checkout_data()
        # 2) try: borrow_copy(copy_id) —— CopyNotAvailable 時 redirect 到
        #    'loans:failed'
        # 3) 成功後建立 Loan（member=request.user，快照欄位從 copy.book 讀，
        #    loan_no 可以用 f"L-{loan.pk:06d}"），redirect 到 'loans:success'
        raise NotImplementedError("完成 checkout() 的 POST 分支")

    return render(request, "loans/checkout.html", {"form": form, "copy": copy})


@login_required
def checkout_success(request, loan_no):
    loan = get_object_or_404(Loan, loan_no=loan_no, member=request.user)
    return render(request, "loans/success.html", {"loan": loan})


def checkout_failed(request):
    return render(request, "loans/failed.html")
