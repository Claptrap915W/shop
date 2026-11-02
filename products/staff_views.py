from rest_framework.exceptions import ValidationError
from rest_framework.generics import ListAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import IsAdminUser

from .models import Product, ProductVariant
from .serializers import StaffProductListSerializer, StaffProductPatchSerializer, StaffVariantListSerializer, StaffVariantPatchSerializer

class StaffProductListView(ListAPIView):
    serializer_class = StaffProductListSerializer
    permission_classes = [IsAdminUser]
    
    def get_queryset(self):
        return Product.objects.select_related('category').order_by('-created_at')


class StaffProductDetailView(RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    lookup_field = 'pk'

    def get_queryset(self):
        return Product.objects.select_related('category').all()
    
    def get_serializer_class(self):
        if self.request.method == "PATCH":
            return  StaffProductPatchSerializer
        else:
            return StaffProductListSerializer

class StaffVariantListView(ListAPIView):
    serializer_class = StaffVariantListSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        variant = ProductVariant.objects.select_related('color', 'product').order_by('stock', 'id')
        stock_lte = self.request.query_params.get('stock_lte')

        if not stock_lte:
            return variant
        
        try:
            threshold = int(stock_lte)
        except ValueError:
            raise ValidationError({'stock_lte': 'Must be an integer.'})
        
        if threshold < 0:
            raise ValidationError({'stock_lte': 'Must be >= 0.'})

        return variant.filter(stock__lte = threshold)

class StaffVariantDetailView(RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    lookup_field = 'pk'

    def get_queryset(self):
        return ProductVariant.objects.select_related('color', 'product').all()
    
    def get_serializer_class(self):
        if self.request.method == "PATCH":
            return  StaffVariantPatchSerializer
        else:
            return StaffVariantListSerializer