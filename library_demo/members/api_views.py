"""
WORKED：csrf_view、me_view 完整示範。
練習：api_login、api_logout 對應 shop P3 Auth API。
"""

import json

from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


def csrf_view(request):
    """WORKED：確保回應帶有 csrftoken cookie。"""
    get_token(request)
    return JsonResponse({"detail": "CSRF cookie set"})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me_view(request):
    """WORKED：未登入時 DRF 自動回 401/403，不用自己判斷。"""
    user = request.user
    return Response({"id": user.id, "username": user.username, "email": user.email})


@csrf_exempt
def api_login(request):
    """
    練習（對應 shop accounts/api_views.py::api_login）。

    契約：
    - 非 POST → 405
    - 缺 username／password → 400
    - 帳密錯誤 → 401
    - 成功 → 200 ＋ {id, username}，並呼叫 django.contrib.auth.login()
      建立 session（前端才能在下一個請求靠 cookie 認得你）
    """
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed"}, status=405)

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"detail": "Invalid JSON"}, status=400)

    # TODO(P3 對應)：取 username/password（缺一個就 400），用 authenticate()
    # 檢查帳密，成功就呼叫 login(request, user) 並回 200，失敗回 401。
    raise NotImplementedError("完成 api_login()")


@csrf_exempt
def api_logout(request):
    """練習：非 POST → 405；否則呼叫 logout(request) 並回 200。"""
    if request.method != "POST":
        return JsonResponse({"detail": "Method not allowed"}, status=405)
    raise NotImplementedError("完成 api_logout()")
