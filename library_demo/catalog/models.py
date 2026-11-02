from django.db import models

from .managers import AvailableBookManager, GenreManager


class Genre(models.Model):
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=90, unique=True)
    parent = models.ForeignKey(
        "self", null=True, blank=True, related_name="children", on_delete=models.CASCADE
    )
    is_active = models.BooleanField(default=True)

    objects = GenreManager()
    all_objects = models.Manager()  # 不過濾，只用于測試建資料⾏也管管下架分類

    def __str__(self):
        return self.name


class Book(models.Model):
    genre = models.ForeignKey(Genre, related_name="books", on_delete=models.PROTECT)
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True)
    author = models.CharField(max_length=120)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = models.Manager()  # 未過濾的預設 manager，Admin／資料修復用
    available = AvailableBookManager()  # 練習完成後，API 一律改用這個

    def __str__(self):
        return self.title


class BookCopy(models.Model):
    """
    可借閱單位（對應 shop 的 ProductVariant）。
    一本書可能有多個實體副本，副本才是真正「可以被借出」的東西。
    """

    book = models.ForeignKey(Book, related_name="copies", on_delete=models.CASCADE)
    barcode = models.CharField(max_length=40, unique=True)
    condition = models.CharField(
        max_length=10,
        choices=[("NEW", "全新"), ("GOOD", "良好"), ("WORN", "舊損")],
        default="GOOD",
    )
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.book.title} #{self.barcode}"
