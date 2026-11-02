from rest_framework import serializers

from products.serializers import ProductListSerializer
from users.models import UserProfile


class ProfileSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    username = serializers.CharField(read_only=True)
    email = serializers.EmailField(read_only=True)
    phone = serializers.CharField(read_only=True)
    address = serializers.CharField(read_only=True)
    points = serializers.IntegerField(read_only=True)
    vip_level = serializers.CharField(read_only=True)
    vip_level_display = serializers.CharField(read_only=True)
    favourites_count = serializers.IntegerField(read_only=True)

    def to_representation(self, user):
        profile, _ = UserProfile.objects.get_or_create(user=user)
        return {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'phone': profile.phone,
            'address': profile.address,
            'points': profile.points,
            'vip_level': profile.vip_level,
            'vip_level_display': profile.vip_level_display,
            'favourites_count': profile.favorites.count(),
        }


class FavouriteProductSerializer(ProductListSerializer):
    """Same list shape as GET /products/: id, name, slug, base_price, image, category."""
    pass
