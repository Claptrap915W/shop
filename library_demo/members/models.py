"""
WORKED：MemberProfile 對應 shop 的 users/models.py::UserProfile，用 signal
自動幫每個新使用者建一份 profile，避免到處寫 get_or_create 防呆。
"""

from django.conf import settings
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver


class MemberProfile(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(max_length=20, blank=True)
    points = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.user.username} 的會員資料"


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_member_profile(sender, instance, created, **kwargs):
    if created:
        MemberProfile.objects.get_or_create(user=instance)
