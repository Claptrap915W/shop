import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/client'
import { AccountLayout } from '../layout/AccountSidebar'

export default function OrderListPage() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        getOrders({ signal: controller.signal })
            .then((data) => setOrders(data.results ?? data))
            .catch((err) => {
                if (err.name === 'AbortError') return
                setError(err.message)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })
        return () => controller.abort()
    }, [])

    if (loading) {
        return (
            <AccountLayout>
                <p className="page-status">Loading orders…</p>
            </AccountLayout>
        )
    }
    if (error) {
        return (
            <AccountLayout>
                <p className="page-status error">{error}</p>
            </AccountLayout>
        )
    }

    return (
        <AccountLayout>
            <h1>Your orders</h1>
            {orders.length === 0 ? (
                <p>No orders yet. <Link to="/products">Start shopping</Link></p>
            ) : (
                <ul className="order-list">
                    {orders.map((order) => (
                        <li key={order.order_no}>
                            <Link to={`/orders/${order.order_no}`}>
                                <strong>{order.order_no}</strong>
                                <span>{order.status}</span>
                                <span>HK$ {order.total}</span>
                                <span>{order.created_at?.slice(0, 10)}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </AccountLayout>
    )
}
