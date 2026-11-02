"""
WORKED：GenreListView 完整示範樹狀＋防遞迴。
練習：BookListView、BookDetailView 對應 shop P1.2／P1.3。
"""

from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.pagination import PageNumberPagination

from .models import Genre
from .serializers import BookDetailSerializer, BookListSerializer, GenreSerializer


class GenreListView(ListAPIView):
    serializer_class = GenreSerializer

    def get_queryset(self):
        return Genre.objects.filter(parent=None)


class BookPagination(PageNumberPagination):
    page_size = 6


class BookListView(ListAPIView):
    serializer_class = BookListSerializer
    pagination_class = BookPagination

    def get_queryset(self):
        raise NotImplementedError("完成 BookListView.get_queryset()")


class BookDetailView(RetrieveAPIView):
    """
    練習（對應 shop P1.3 的 ProductDetailView）。

    契約：GET /api/v1/books/{slug}/ → 200／404；lookup 用 slug，不是 pk
    （回頭看 shop checklist P1.3 錯誤菜單第 1 項——lookup_field 沒改對，
    打 slug 會得到 404）。
    """

    serializer_class = BookDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        raise NotImplementedError("完成 BookDetailView.get_queryset()（用 Book.available，記得 prefetch copies）")
