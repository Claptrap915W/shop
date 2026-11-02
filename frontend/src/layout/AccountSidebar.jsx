import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AccountSidebar() {
    const { user } = useAuth()
    if (!user) return null

    return (
        <aside className="account-sidebar">
            <p className="account-name">{user.username}</p>
            {user.email && <p className="muted">{user.email}</p>}
            {user.vip_level_display && <p>{user.vip_level_display}</p>}
            <p className="muted">Points {user.points ?? 0}</p>
            <p className="muted">Favourites {user.favourites_count ?? 0}</p>
            <nav aria-label="Account">
                <NavLink to="/dashboard" end>Dashboard</NavLink>
                <NavLink to="/orders">Orders</NavLink>
                <NavLink to="/favourites">Favourites</NavLink>
            </nav>
        </aside>
    )
}

export function AccountLayout({ children }) {
    return (
        <div className="account-layout">
            <AccountSidebar />
            <div className="account-main">{children}</div>
        </div>
    )
}
