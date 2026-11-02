"""WORKED：對應 shop 的 pages/views.py::index，示範首頁怎麼擈精選資料。"""

from django.shortcuts import render

from catalog.models import Book


def index(request):
    picks = Book.available.all()[:6]
    return render(request, "pages/index.html", {"picks": picks})
