import { useState, useEffect } from "react"
import { getStaffOrders } from "../../api/client"
import { Link } from "react-router-dom"

export default function StaffOrderListPage() {
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [q, setQ] = useState('')

    useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        setError(null)

        getStaffOrders({ q: q || undefined, signal: controller.signal })
        .then((data) => setOrders(data.results ?? []))
        .catch((err) => {
            if (err.name === 'AbortError') return
            if (err.status === 403){
                setError('需要 staff 權限才能查看訂單（請用 staff 帳號登入）')
            } else {
                setError(err.message)
            }
        })
        .finally(() => {
            if (!controller.signal.aborted) setLoading(false)
        })

        return () => controller.abort()
    }, [q])

    if (loading) {
        return (
            <main>
            <h1>客服 · 訂單列表</h1>
            <p>載入中…</p>
            </main>
        )
        }
        
    if (error) {
    return (
        <main>
        <h1>客服 · 訂單列表</h1>
        <p>錯誤：{error}</p>
        </main>
    )
    }
    return (
        <main>
            <h1>客服 · 訂單列表</h1>
            <form onSubmit={(e) => {
                e.preventDefault()
                setQ(e.target.elements.search.value.trim())
            }}>
                <input name="search" placeholder="Order_no / Email / Phone / Name" />
                <button type="submit">search</button>
            </form>
            {orders.length === 0 ? (
                <p>沒有符合的訂單</p>
            ) : (
                <ul>
                    {orders.map((order) => (
                        <li key={order.order_no}>
                            <Link to={`/staff/orders/${order.order_no}`}>
                            {order.order_no} · {order.full_name} · {order.email} ·
                            HK$ {order.total} · {order.status} · {order.fulfillment_status}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    )
}