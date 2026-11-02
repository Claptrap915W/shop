from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("", views.book_list, name="list"),
    path("<slug:slug>/", views.book_detail, name="detail"),
]
