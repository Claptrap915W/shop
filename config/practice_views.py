from rest_framework.decorators import api_view
from rest_framework.response import Response
from config.practice_serializers import PracticeProductSerializer

@api_view(["GET"])
def practice_product(request):
    name = request.query_params.get("name", "帽")
    price = 30
    subtotal = 0

    try:
        quantity = int(request.query_params.get("quantity", 3))
    except ValueError:
        return Response(
        {"error":"數量必須是整數",},
        status=400,
        )
    if quantity < 1:
        return Response({"error":"數量必須大於0"},status=400)

    subtotal = price * quantity

    product = {"name": name, "price": price, "quantity": quantity, "subtotal" : subtotal}
    return Response(product, status=200)

@api_view(["POST"])
def practice_echo(request):
    serializer = PracticeProductSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    name = data["name"]
    quantity = data["quantity"]
    price = 30
    subtotal = quantity * price

    product = {"name":name, "quantity": quantity, "subtotal": subtotal}

    return Response(product)