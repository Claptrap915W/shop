"""
WORKED：GenreSerializer、BookCopyPreviewSerializer 完整示範白名單／唯讀輸出。
練習：BookListSerializer、BookDetailSerializer 只留欄位清單提示。
"""

from rest_framework import serializers

from .models import Book, BookCopy, Genre


class GenreSerializer(serializers.ModelSerializer):
    """WORKED。對應 shop P1.1：白名單只放前端真的要用的欄位，children 遞迴。"""

    children = serializers.SerializerMethodField()

    class Meta:
        model = Genre
        fields = ["id", "name", "slug", "children"]

    def get_children(self, obj):
        return GenreSerializer(obj.children.all(), many=True).data


class BookListSerializer(serializers.ModelSerializer):
    """
    練習。契約：列表頁只需要 id、title、slug、author、genre（名稱就好，
    不需要已經 join 出來的全部副本清單）。不要把 Book 模型的所有欄位都放進來，
    列表頁不需要 description 這種大欄位。
    """

    class Meta:
        model = Book
        fields = []  # TODO(P1.2 對應)：填入白名單欄位


class BookCopyPreviewSerializer(serializers.ModelSerializer):
    """
    WORKED：detail 頁用它列出每個副本，讓使用者選出要借的 copy_id。
    對應 shop 的 ProductVariantSerializer（`is_available` 用布林，不用字串哨兵——
    回頭看 shop checklist P1.3 錯誤菜單第 3 項，缺貨用字串哨兵是真的地雷）。
    """

    class Meta:
        model = BookCopy
        fields = ["id", "barcode", "condition", "is_available"]
        read_only_fields = fields


class BookDetailSerializer(serializers.ModelSerializer):
    """
    練習（對應 shop P1.3 的 ProductDetailSerializer）。

    契約：除了 BookListSerializer 的欄位，還要有 genre（已已，不是 id）、
    copies（BookCopyPreviewSerializer，many=True，包含不可借的副本，
    用 is_available 讓前端 gray out，不能直接濾掉——濾掉會讓使用者不知道
    「這本書其實有，只是都借出去了」跟「這本書根本不存在」的差別）。

    提示：genre 要用 GenreSerializer(read_only=True) 還是自訂一個更小的
    序列化器？想一下 detail 頁需要 genre 的 children 嗎。
    """

    class Meta:
        model = Book
        fields = []  # TODO(P1.3 對應)：填入白名單欄位，含 genre 與 copies
