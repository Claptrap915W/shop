from django.urls import path

from . import views

app_name = "loans"

urlpatterns = [
    path("checkout/<int:copy_id>/", views.checkout, name="checkout"),
    path("success/<str:loan_no>/", views.checkout_success, name="success"),
    path("failed/", views.checkout_failed, name="failed"),
]
