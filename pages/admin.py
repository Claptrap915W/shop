from django.contrib import admin
from unfold.admin import ModelAdmin
from .models import NewsletterSubscriber


@admin.register(NewsletterSubscriber)
class NewsletterSubscriberAdmin(ModelAdmin):
    pass
