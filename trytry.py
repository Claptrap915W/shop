import json

def calculate_total(price, quantity):
    if quantity < 0 or price < 0:
        raise ValueError("數量或單價唔可以小於 0")
    
    total = price * quantity
    shipping = 0
    sub = 1

    if quantity >= 10:
        sub = 0.8
    elif quantity >= 5:
        sub = 0.9

    subtotal = total * sub

    if subtotal < 100 and quantity != 0:
        shipping = 20

    final_total = subtotal + shipping

    return {"折後金額":subtotal, "運費":shipping, "最終總額":final_total}

def calculate_cart_total(items):
    total = 0

    for item in items:
        total += item["price"]*item["quantity"]

    return total

cal = calculate_total(20,5)

print(f'折後金額: {cal["折後金額"]}')
print(f'運費: {cal["運費"]}')
print(f'最終總額: {cal["最終總額"]}')

items = [
    {"name": "T-shirt", "price": 50, "quantity": 2},
    {"name": "帽", "price":30, "quantity":3}
]

for item in items:
    json_text = json.dumps(item)
    print(json_text)
    print(f"{item["name"]}:{item["price"]*item["quantity"]}")
cart_total = calculate_cart_total(items)

product = {"name": "帽", "price": 30, "quantity": 3}
product_json = json.dumps(product,ensure_ascii=False)
product_data = json.loads(product_json)
print(f"{product_data["name"]}")

print(f"商品總額:{cart_total}")