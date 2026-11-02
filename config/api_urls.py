from django.urls import include, path
from rest_framework.routers import DefaultRouter

from products.api_views import CategoryTreeView, ProductListView, ProductDetailView
from accounts.api_views import (
    api_login,
    api_logout,
    api_register,
    csrf_view,
    favourites_view,
    profile_view,
    toggle_favourite_view,
)
from carts.api_views import CartListCreateView, CartItemDetailView
from orders.api_views import OrderListCreateView, OrderDetailView
from config.practice_views import practice_product, practice_echo


router = DefaultRouter()

urlpatterns = [
    path('', include(router.urls)),
    path('categories/', CategoryTreeView.as_view(), name='api-categories'),
    path('products/', ProductListView.as_view(), name='api-products'),
    path('products/<slug:slug>/', ProductDetailView.as_view(), name='api-product-detail'),
    path('csrf/', csrf_view, name='api-csrf'),
    path('auth/login/', api_login, name='api-login'),
    path('auth/logout/', api_logout, name='api-logout'),
    path('auth/register/', api_register, name='api-register'),
    path('profile/', profile_view, name='api-profile'),
    path('favourites/', favourites_view, name='api-favourites'),
    path('favourites/<int:product_id>/', toggle_favourite_view, name='api-toggle-favourite'),
    path('cart/', CartListCreateView.as_view(), name='api-cart'),
    path('cart/items/', CartListCreateView.as_view(), name='api-cart-items'),
    path('cart/items/<int:variant_id>/', CartItemDetailView.as_view(), name='api-cart-item-detail'),
    path('orders/', OrderListCreateView.as_view(), name='api-orders'),
    path('orders/<str:order_no>/', OrderDetailView.as_view(), name='api-orders-detail'),
    path('staff/', include('config.staff_urls')),
    path('practice/product/', practice_product, name='practice-product'),
    path('practice/echo/', practice_echo, name='practice-echo'),
]