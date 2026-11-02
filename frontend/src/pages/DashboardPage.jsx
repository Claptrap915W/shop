import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getOrders } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { AccountLayout } from '../layout/AccountSidebar'

export default function DashboardPage() {
    const { user, ready } = useAuth()
    const [orderCount, setOrderCount] = useState(null)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!user) return
        const controller = new AbortController()
        getOrders({ signal: controller.signal })
            .then((data) => {
                setOrderCount(data.count ?? 0)
            })
            .catch((err) => {
                if (err.name === 'AbortError') return
                setError(err.message)
            })
        return () => controller.abort()
    }, [user])

    if (!ready || !user) {
        return (
            <AccountLayout>
                <p className="page-status">Loading…</p>
            </AccountLayout>
        )
    }

    return (
        <AccountLayout>
            <h1>Welcome back, {user.username}</h1>
            {error && <p className="page-status error">{error}</p>}
            <div className="account-stats">
                <div className="account-stat">
                    <h2>Point Balance</h2>
                    <p>{user.points ?? 0}</p>
                </div>
                <Link to="/orders" className="account-stat">
                    <h2>Order History</h2>
                    <p>{error ? '—' : (orderCount ?? '…')}</p>
                </Link>
                <Link to="/favourites" className="account-stat">
                    <h2>Total Favourites</h2>
                    <p>{user.favourites_count ?? 0}</p>
                </Link>
            </div>
        </AccountLayout>
    )
}
