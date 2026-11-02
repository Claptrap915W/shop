export default function PracticePage() {
    const product = {name : "帽", price: 30, quantity: 2};
    const subtotal = product.price * product.quantity

    return (
        <div>
            <h1>{product.name}</h1>
            <p>單價：{product.price}</p>
            <p>數量：{product.quantity}</p>
            <p>小計：{subtotal}</p>
        </div>
    )
}