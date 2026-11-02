from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([IsAdminUser])
def staff_ping(request):
    return Response({'detail': f'is staff:{request.user.is_staff}'})