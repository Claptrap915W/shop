"""
WORKED：簡化版模板頁面，對應 shop 的 products/views.py（雙軄並存：
template 店面跟 api_views.py 的 DRF API 各自独立，共用同一份 Book/Genre 資料）。
"""

from django.shortcuts import get_object_or_404, render

from .models import Book, Genre


def book_list(request):
    q = request.GET.get("q", "").strip()
    genre_slug = request.GET.get("genre", "")

    books = Book.available.all()
    if q:
        books = books.filter(title__icontains=q).distinct()
    if genre_slug:
        genre = get_object_or_404(Genre, slug=genre_slug)
        books = books.filter(genre=genre)

    return render(
        request,
        "catalog/book_list.html",
        {
            "books": books,
            "genres": Genre.objects.filter(parent=None),
            "q": q,
            "genre_slug": genre_slug,
        },
    )


def book_detail(request, slug):
    book = get_object_or_404(Book.available, slug=slug)
    return render(request, "catalog/book_detail.html", {"book": book, "copies": book.copies.all()})
