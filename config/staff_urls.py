from django.urls import path

from config.staff_views import staff_ping
from orders.staff_views import StaffOrderListView, StaffOrderDetailView
from products.staff_views import StaffProductDetailView, StaffProductListView, StaffVariantListView, StaffVariantDetailView

urlpatterns = [
    path('ping/', staff_ping, name='staff-ping'),
    path('orders/', StaffOrderListView.as_view(), name='staff-order'),
    path('orders/<str:order_no>/', StaffOrderDetailView.as_view(), name='staff-order-detail'),
    path('products/', StaffProductListView.as_view(), name='staff-products'),
    path('products/<int:pk>/', StaffProductDetailView.as_view(), name='staff-product-detail'),
    path('variants/', StaffVariantListView.as_view(), name='staff-products-variants'),
    path('variants/<int:pk>/', StaffVariantDetailView.as_view(), name='staff-product-variant-detail'),
]