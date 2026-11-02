from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include(("pages.urls", "pages"), namespace="pages")),
    path("books/", include(("catalog.urls", "catalog"), namespace="catalog")),
    path("members/", include(("members.urls", "members"), namespace="members")),
    path("shelf/", include(("shelf.urls", "shelf"), namespace="shelf")),
    path("loans/", include(("loans.urls", "loans"), namespace="loans")),
    path("api/v1/", include("config.api_urls")),
]
