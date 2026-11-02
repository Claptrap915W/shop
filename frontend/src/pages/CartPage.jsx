import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useState } from 'react'

export default function CartPage() {
    const { cart, loading, update, remove } = useCart()
    const [message, setMessage] = useState(null)
    const [busyId, setBusyId] = useState(null)

    async function changeQuantity(item, nextQuantity) {
        setMessage(null)
        setBusyId(item.variant_id)
        try {
            if (nextQuantity < 1) {
                await remove(item.variant_id)
            } else {
                await update(item.variant_id, nextQuantity)
            }
        } catch (err) {
            if (err.status === 409 && err.body?.available != null) {
                setMessage(`Only ${err.body.available} available for ${item.product_name}.`)
            } else if (err.status === 400) {
                setMessage('Quantity must be at least 1.')
            } else {
                setMessage(err.message)
            }
        } finally {
            setBusyId(null)
        }
    }

    if (loading) return <p className="page-status">Loading cart…</p>

    const items = cart.items ?? []

    return (
        <section>
            <h1>Your cart</h1>
            {message && <p className="page-status error">{message}</p>}

            {items.length === 0 ? (
                <p className="cart-empty">Your cart is empty. <Link to="/products">Continue shopping</Link></p>
            ) : (
                <>
                    <div className="cart-head">
                        <span />
                        <span>Product</span>
                        <span>Price</span>
                        <span>Qty</span>
                        <span>Subtotal</span>
                    </div>
                    <ul className="cart-list">
                        {items.map((item) => (
                            <li key={item.variant_id} className="cart-row">
                                {item.image ? (
                                    <img src={item.image} alt={item.product_name} />
                                ) : (
                                    <div className="image-placeholder small">No image</div>
                                )}
                                <div>
                                    <strong>{item.product_name}</strong>
                                    <p className="muted">
                                        {item.color?.name} / {item.size}
                                    </p>
                                </div>
                                <p>HK$ {item.price}</p>
                                <div className="qty-controls">
                                    <button
                                        type="button"
                                        disabled={busyId === item.variant_id || item.quantity <= 1}
                                        onClick={() => changeQuantity(item, item.quantity - 1)}
                                    >
                                        −
                                    </button>
                                    <span>{item.quantity}</span>
                                    <button
                                        type="button"
                                        disabled={busyId === item.variant_id}
                                        onClick={() => changeQuantity(item, item.quantity + 1)}
                                    >
                                        +
                                    </button>
                                </div>
                                <div>
                                    <p>HK$ {item.subtotal}</p>
                                    <button
                                        type="button"
                                        className="text-button"
                                        disabled={busyId === item.variant_id}
                                        onClick={() => changeQuantity(item, 0)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <div className="cart-footer">
                        <p className="cart-total">Total: HK$ {cart.total_price}</p>
                        <Link to="/checkout" className="button-link">Checkout</Link>
                    </div>
                </>
            )}
        </section>
    )
}
