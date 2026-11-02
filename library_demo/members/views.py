"""
WORKED：註冊／登入沙用 Django 內建流程，對應 shop 的 accounts/urls.py 用內建
LoginView／LogoutView 這個決定——不要自己重寫登入。
"""

from django.contrib.auth import login
from django.shortcuts import redirect, render

from .forms import RegisterForm


def register_view(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            return redirect("pages:index")
    else:
        form = RegisterForm()
    return render(request, "members/register.html", {"form": form})
