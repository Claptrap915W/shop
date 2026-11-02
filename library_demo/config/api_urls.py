from django.urls import path

from catalog.api_views import BookDetailView, BookListView, GenreListView
from loans.api_views import CheckoutView, MyLoanDetailView, MyLoanListView
from members.api_views import api_login, api_logout, csrf_view, me_view
from shelf.api_views import ShelfItemView, ShelfListView

urlpatterns = [
    path("genres/", GenreListView.as_view(), name="genre-list"),
    path("books/", BookListView.as_view(), name="book-list"),
    path("books/<slug:slug>/", BookDetailView.as_view(), name="book-detail"),
    path("csrf/", csrf_view, name="api-csrf"),
    path("auth/login/", api_login, name="api-login"),
    path("auth/logout/", api_logout, name="api-logout"),
    path("me/", me_view, name="api-me"),
    path("shelf/", ShelfListView.as_view(), name="shelf-list"),
    path("shelf/items/", ShelfItemView.as_view(), name="shelf-item-add"),
    path("shelf/items/<int:copy_id>/", ShelfItemView.as_view(), name="shelf-item-detail"),
    path("loans/", MyLoanListView.as_view(), name="my-loans"),
    path("loans/<str:loan_no>/", MyLoanDetailView.as_view(), name="my-loan-detail"),
    path("checkout/", CheckoutView.as_view(), name="checkout"),
]
