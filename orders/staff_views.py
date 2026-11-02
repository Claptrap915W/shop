from rest_framework.generics import ListAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import IsAdminUser
from django.db.models import Q

from .models import Order
from .serializers import StaffOrderListSerializer, StaffOrderDetailSerializer, StaffOrderPatchSerializer

class StaffOrderListView(ListAPIView):
    serializer_class = StaffOrderListSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        orders = Order.objects.all().order_by('-created_at')
        query = self.request.query_params.get('q','').strip()

        if query:
            orders = orders.filter(
                Q(order_no__icontains=query) | 
                Q(email__icontains=query) | 
                Q(full_name__icontains=query) | 
                Q(phone__icontains=query)
            )
        return orders

class StaffOrderDetailView(RetrieveUpdateAPIView):
    permission_classes = [IsAdminUser]
    lookup_field = "order_no"

    def get_queryset(self):
        return Order.objects.all().select_related('payment').prefetch_related('items')

    def get_serializer_class(self):
        if self.request.method == 'PATCH':
            return StaffOrderPatchSerializer
        else :
            return StaffOrderDetailSerializer

    


