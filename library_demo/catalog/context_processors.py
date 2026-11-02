from .models import Genre


def nav_genres(request):
    """WORKED：對應 shop 的 products/context_processors.py::navbar_categories。"""
    return {"nav_genres": Genre.objects.filter(parent=None)}
