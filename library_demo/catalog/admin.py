from django.contrib import admin

from .models import Book, BookCopy, Genre


class BookCopyInline(admin.TabularInline):
    """WORKED：對應 shop 的 ProductVariantInline，一站式管理副本清單。"""

    model = BookCopy
    extra = 1


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "parent", "is_active")
    list_filter = ("parent", "is_active")
    search_fields = ("name",)


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "genre", "is_active", "created_at")
    list_filter = ("genre", "is_active")
    search_fields = ("title", "author")
    inlines = [BookCopyInline]
