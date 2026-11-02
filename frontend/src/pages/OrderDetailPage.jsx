import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getOrder } from '../api/client'
import { AccountLayout } from '../layout/AccountSidebar'

export default function OrderDetailPage() {
    const { orderNo } = useParams()
    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        getOrder(orderNo, controller.signal)
            .then(setOrder)
            .catch((err) => {
                if (err.name === 'AbortError') return
                setError(err.message)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })
        return () => controller.abort()
    }, [orderNo])

    if (loading) {
        return (
            <AccountLayout>
                <p className="page-status">Loading order…</p>
            </AccountLayout>
        )
    }
    if (error) {
        return (
            <AccountLayout>
                <p><Link to="/orders">← Back to orders</Link></p>
                <p className="page-status error">{error}</p>
            </AccountLayout>
        )
    }
    if (!order) return null

    return (
        <AccountLayout>
            <p><Link to="/orders">← Back to orders</Link></p>
            <h1>Order {order.order_no}</h1>
            <p>Status: {order.status_display || order.status}</p>
            <p>Total: HK$ {order.total}</p>
            <p>{order.full_name} · {order.email} · {order.phone}</p>
            <p>{order.address}</p>

            {order.payment && (
                <div className="payment-box">
                    <h2>Payment</h2>
                    <p>{order.payment.method_display}</p>
                    <p>Card **** **** **** {order.payment.card_last_four}</p>
                    {order.payment.transaction_id && <p>Transaction {order.payment.transaction_id}</p>}
                </div>
            )}

            <h2>Items</h2>
            <ul className="order-items">
                {order.items?.map((item, index) => (
                    <li key={`${item.product_name}-${index}`}>
                        {item.image_url ? (
                            <img src={item.image_url} alt={item.product_name} />
                        ) : (
                            <div className="image-placeholder small">No image</div>
                        )}
                        <div>
                            <strong>{item.product_name}</strong>
                            <p className="muted">{item.color_name} / {item.size} × {item.quantity}</p>
                        </div>
                        <span>HK$ {item.subtotal}</span>
                    </li>
                ))}
            </ul>
        </AccountLayout>
    )
}
