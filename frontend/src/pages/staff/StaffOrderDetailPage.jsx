import { useEffect, useState } from 'react'
import { Link, useParams } from "react-router-dom"
import { getStaffOrder, patchStaffOrder } from '../../api/client'

const BASE_URL = import.meta.env.VITE_API_URL

export default function StaffOrderDetailPage() {
    const { orderNo } = useParams()
    const [order, setOrder] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [notes, setNotes] = useState('')
    const [fulfillmentStatus, setFulfillmentStatus] = useState('unfulfilled')
    const [submitting, setSubmitting] = useState(false)
    const [saveMessage, setSaveMessage] = useState(null)

    useEffect(() => {
        fetch(`${BASE_URL}/csrf/`, { credentials: 'include'})
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        setError(null)

        getStaffOrder(orderNo, controller.signal)
            .then((data) => {
                setOrder(data)
                setFulfillmentStatus(data.fulfillment_status)
                setNotes(data.internal_notes ?? '')
            })
            .catch((err) => {
                if (err.name === 'AbortError') return
                if (err.status === 403) setError('需要 staff 權限')
                else if (err.status === 404) setError('查無此訂單')
                else setError(err.message)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [orderNo])

    async function handleSave(e) {
        e.preventDefault()
        setSubmitting(true)
        setSaveMessage(null)
        try {
            const updated = await patchStaffOrder(orderNo, {
                fulfillment_status: fulfillmentStatus,
                internal_notes: notes,
            }) 
            setFulfillmentStatus(updated.fulfillment_status)
            setNotes(updated.internal_notes)
            const fresh = await getStaffOrder(orderNo)
            setOrder(fresh)
            setSaveMessage('已儲存')

        } catch (err){
            setSaveMessage(`儲存失敗 : ${err.message}`)
        } finally {
            setSubmitting(false)
        }
    }

    if (loading) {
        return (
            <main>
                <p><Link to="/staff/orders">← 返回列表</Link></p>
                <p>載入中…</p>
            </main>
        )
    }
    if (error) {
        return (
            <main>
                <p><Link to="/staff/orders">← 返回列表</Link></p>
                <p>錯誤：{error}</p>
            </main>
        )
    }

    if (!order) {
        return (
        <main>
            <p><Link to="/staff/orders">← 返回列表</Link></p>
            <p>無法載入訂單資料</p>
        </main>
        )
    }
    return (
        <main>
            <p><Link to="/staff/orders">← 返回列表</Link></p>
            <h1>客服 · 訂單詳情：{order.order_no}</h1>
            <section>
                <h2>收件（唯讀）</h2>
                <p>{order.full_name} · {order.email} · {order.phone}</p>
                <p>{order.address}</p>

                <h2>訂單明細（唯讀）</h2>
                <ul>
                    {order.items?.map((item) => (
                    <li key={`${item.product_name}-${item.size}-${item.quantity}`}>
                        {item.product_name} / {item.color_name} / {item.size} ×{item.quantity} — HK$ {item.subtotal}
                    </li>
                    ))}
                </ul>

                <p>
                    Subtotal {order.subtotal} · 運費 {order.shipping_fee} · 稅 {order.tax} · 折扣 {order.discount_amount} · Total {order.total}
                </p>
                <p>付款狀態：{order.status_display ?? order.status}</p>
                {order.payment && (
                    <p>付款：{order.payment.method_display} · 尾號 {order.payment.card_last_four}</p>
                )}
            </section>
            <form onSubmit={handleSave}>
                <label>
                    出貨狀態
                    <select value={fulfillmentStatus} onChange={(e) => setFulfillmentStatus(e.target.value)}>
                        <option value="unfulfilled">Unfulfilled</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                    </select>
                </label>
                <label>
                    備註
                    <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
                </label>
                <button type="submit" disabled={submitting}>{submitting ? '儲存中...' : '儲存'}</button>
                {saveMessage && <p>{saveMessage}</p>}
            </form>

        </main>
    )
}