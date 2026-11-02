import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { checkout } from '../api/client'
import { useCart } from '../context/CartContext'

const EMPTY_FORM = {
    full_name: '',
    email: '',
    phone: '',
    address: '',
    card_number: '',
    card_expiry: '',
    card_cvc: '',
}

function flattenErrors(body) {
    if (!body) return 'Checkout failed.'
    if (body.reason === 'stock' && Array.isArray(body.items)) {
        return body.items
            .map((item) => `${item.product}: requested ${item.requested}, available ${item.available}`)
            .join(' ')
    }
    const detail = body.detail
    if (detail && typeof detail === 'object') {
        return Object.entries(detail)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(' ') : messages}`)
            .join(' ')
    }
    if (typeof detail === 'string') return detail
    if (body.reason) return `${body.reason}${detail ? `: ${JSON.stringify(detail)}` : ''}`
    return JSON.stringify(body)
}

export default function CheckoutPage() {
    const { cart, loading, refresh } = useCart()
    const navigate = useNavigate()
    const [form, setForm] = useState(EMPTY_FORM)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState(null)
    const [stockItems, setStockItems] = useState([])

    function update(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitting(true)
        setError(null)
        setStockItems([])
        try {
            const data = await checkout(form)
            await refresh()
            navigate(`/orders/${data.order_no}`)
        } catch (err) {
            if (err.status === 409 && err.body?.reason === 'stock') {
                setStockItems(err.body.items ?? [])
                setError('Some items are out of stock. Adjust quantities and try again.')
            } else if (err.status === 400) {
                setError(flattenErrors(err.body))
            } else {
                setError(err.message)
            }
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) return <p className="page-status">Loading cart…</p>

    const items = cart.items ?? []
    if (items.length === 0) {
        return (
            <section>
                <h1>Checkout</h1>
                <p>Your cart is empty. <Link to="/products">Continue shopping</Link></p>
            </section>
        )
    }

    return (
        <section className="checkout">
            <div className="checkout-top">
                <h1>Checkout</h1>
                <Link to="/cart">Back to Cart</Link>
            </div>
            <div className="checkout-grid">
                <form onSubmit={handleSubmit} className="stack-form" id="checkout-form">
                    <div className="checkout-card">
                        <h2>Shipping</h2>
                        <label>
                            Full name
                            <input
                                name="full_name"
                                value={form.full_name}
                                onChange={(event) => update('full_name', event.target.value)}
                                required
                            />
                        </label>
                        <label>
                            Email
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={(event) => update('email', event.target.value)}
                                required
                            />
                        </label>
                        <label>
                            Phone
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={(event) => update('phone', event.target.value)}
                                required
                            />
                        </label>
                        <label>
                            Address
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={(event) => update('address', event.target.value)}
                                required
                            />
                        </label>
                    </div>

                    <div className="checkout-card">
                        <h2>Payment</h2>
                        <label>
                            Card number
                            <input
                                name="card_number"
                                inputMode="numeric"
                                autoComplete="cc-number"
                                value={form.card_number}
                                onChange={(event) => update('card_number', event.target.value)}
                                required
                            />
                        </label>
                        <label>
                            Expiry (MM/YY)
                            <input
                                name="card_expiry"
                                placeholder="09/28"
                                value={form.card_expiry}
                                onChange={(event) => update('card_expiry', event.target.value)}
                                required
                            />
                        </label>
                        <label>
                            CVC
                            <input
                                name="card_cvc"
                                inputMode="numeric"
                                autoComplete="cc-csc"
                                value={form.card_cvc}
                                onChange={(event) => update('card_cvc', event.target.value)}
                                required
                            />
                        </label>

                        {stockItems.length > 0 && (
                            <ul className="stock-errors">
                                {stockItems.map((item) => (
                                    <li key={`${item.product}-${item.available}`}>
                                        {item.product}: requested {item.requested}, available {item.available}
                                    </li>
                                ))}
                            </ul>
                        )}
                        {error && <p className="page-status error">{error}</p>}

                        <button type="submit" className="primary-button" disabled={submitting}>
                            {submitting ? 'Processing…' : 'Confirm & pay'}
                        </button>
                    </div>
                </form>

                <aside className="checkout-summary checkout-card">
                    <h2>Order summary</h2>
                    <ul>
                        {items.map((item) => (
                            <li key={item.variant_id}>
                                {item.product_name} × {item.quantity}
                                <span>HK$ {item.subtotal}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="cart-total">Total: HK$ {cart.total_price}</p>
                    <Link to="/cart">Edit cart</Link>
                </aside>
            </div>
        </section>
    )
}
