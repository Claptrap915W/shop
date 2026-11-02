import json
from loguru import logger
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from carts.services import merge_session_cart_into_db
from products.models import Product
from users.models import UserProfile

from .forms import RegisterForm
from .serializers import FavouriteProductSerializer, ProfileSerializer

def csrf_view(request):
    get_token(request)
    return JsonResponse({'detail': 'CSRF cookie set'})

def api_login(request):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'detail': 'Invalid JSON'}, status=400)
    
    username = data.get('username') or ''
    password = data.get('password') or ''
    if not username or not password:
        return JsonResponse(
            {'detail': 'username and password required'},
            status=400,
        )
    
    user = authenticate(request, username=username, password=password)
    if user is None:
        return JsonResponse({'detail': 'Invalid credentials'}, status=401)
    
    try:
        merge_session_cart_into_db(request, user)
    except Exception:
        logger.exception(f'Failed to merge session cart for user {user.username}')

    login(request, user)
    return JsonResponse({
        'id': user.id,
        'username': user.username,
    })

def api_logout(request):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)

    logout(request)
    return JsonResponse({'detail': 'Logged out'})


def api_register(request):
    if request.method != 'POST':
        return JsonResponse({'detail': 'Method not allowed'}, status=405)

    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'detail': 'Invalid JSON'}, status=400)

    form = RegisterForm({
        'username': data.get('username', ''),
        'email': data.get('email', ''),
        'password1': data.get('password1', ''),
        'password2': data.get('password2', ''),
    })
    if not form.is_valid():
        return JsonResponse(form.errors, status=400)

    user = form.save()
    try:
        merge_session_cart_into_db(request, user)
    except Exception:
        logger.exception(f'Failed to merge session cart for user {user.username}')

    login(request, user)
    return JsonResponse({
        'id': user.id,
        'username': user.username,
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile_view(request):
    return Response(ProfileSerializer(request.user).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def favourites_view(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    products = profile.favorites.select_related('category').all()
    return Response(
        FavouriteProductSerializer(
            products,
            many=True,
            context={'request': request},
        ).data
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_favourite_view(request, product_id):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    product = get_object_or_404(Product, id=product_id)

    if profile.favorites.filter(pk=product.pk).exists():
        profile.favorites.remove(product)
        status = 'removed'
    else:
        profile.favorites.add(product)
        status = 'added'

    return Response({'status': status, 'product_id': product_id})