from django.contrib import admin

from .models import Loan


@admin.register(Loan)
class LoanAdmin(admin.ModelAdmin):
    """WORKED：只列快照欄位，不能改歷史紀錄——對應 shop OrderAdmin 的唯讀原則。"""

    list_display = ("loan_no", "book_title_snapshot", "member", "status", "borrowed_at")
    list_filter = ("status",)
    search_fields = ("loan_no", "book_title_snapshot", "member__username")
    readonly_fields = ("loan_no", "book_title_snapshot", "book_author_snapshot", "borrowed_at")
