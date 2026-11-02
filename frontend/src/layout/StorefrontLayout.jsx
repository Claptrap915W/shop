import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate, useSearchParams } from 'react-router-dom'
import { getCategories } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { BagIcon, HeartIcon, SearchIcon } from './icons'

export default function StorefrontLayout() {
    const { user, ready, logout } = useAuth()
    const { cart, refresh } = useCart()
    const [categories, setCategories] = useState([])
    const [searchParams] = useSearchParams()
    const [q, setQ] = useState(searchParams.get('q') || '')
    const [navOpen, setNavOpen] = useState(false)
    const [subscribeNote, setSubscribeNote] = useState(null)
    const [subscribeOpen, setSubscribeOpen] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        getCategories()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]))
    }, [])

    useEffect(() => {
        setQ(searchParams.get('q') || '')
    }, [searchParams])

    function handleSearch(event) {
        event.preventDefault()
        const query = q.trim()
        setNavOpen(false)
        navigate(query ? `/products?q=${encodeURIComponent(query)}` : '/products')
    }

    async function handleLogout() {
        await logout()
        await refresh()
        setNavOpen(false)
        navigate('/')
    }

    useEffect(() => {
        if (sessionStorage.getItem('nova-subscribe-seen')) return
        setSubscribeOpen(true)
    }, [])

    function dismissSubscribe() {
        sessionStorage.setItem('nova-subscribe-seen', '1')
        setSubscribeOpen(false)
    }

    function handleSubscribe(event) {
        event.preventDefault()
        setSubscribeNote('Subscription is not wired yet.')
    }

    return (
        <div className={navOpen ? 'storefront nav-open' : 'storefront'}>
            <div className="topbar">Welcome to NOVA</div>

            <header className="site-header">
                <div className="header-inner">
                    <Link to="/" className="logo" onClick={() => setNavOpen(false)}>NOVA</Link>

                    <button
                        type="button"
                        className="nav-toggle"
                        aria-expanded={navOpen}
                        aria-controls="main-header"
                        onClick={() => setNavOpen((open) => !open)}
                    >
                        Menu
                    </button>

                    <div id="main-header" className="header-collapse">
                        <nav className="main-nav" aria-label="Main">
                            <NavLink to="/" end onClick={() => setNavOpen(false)}>Home</NavLink>
                            <span className="star-divider" aria-hidden="true" />
                            <NavLink to="/about" onClick={() => setNavOpen(false)}>About</NavLink>
                            <span className="star-divider" aria-hidden="true" />
                            <div className="nav-dropdown">
                                <NavLink to="/products" onClick={() => setNavOpen(false)}>Shop</NavLink>
                                <div className="nav-dropdown-menu">
                                    <Link to="/products" onClick={() => setNavOpen(false)}>All products</Link>
                                    {categories.map((cat) => (
                                        <Link
                                            key={cat.id}
                                            to={`/products?category=${cat.slug}`}
                                            onClick={() => setNavOpen(false)}
                                        >
                                            {cat.name}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                            <span className="star-divider" aria-hidden="true" />
                            <NavLink to="/blog" onClick={() => setNavOpen(false)}>Blog</NavLink>
                        </nav>

                        <div className="header-tools">
                            <form className="search-form" onSubmit={handleSearch}>
                                <input
                                    type="search"
                                    name="q"
                                    value={q}
                                    onChange={(event) => setQ(event.target.value)}
                                    placeholder="Search products…"
                                    aria-label="Search products"
                                />
                                <button type="submit" className="icon-link search-icon-button">
                                    <SearchIcon />
                                </button>
                            </form>

                            <div className="header-actions">
                                <Link
                                    to="/favourites"
                                    className="icon-link"
                                    onClick={() => setNavOpen(false)}
                                >
                                    <HeartIcon />
                                </Link>
                                <Link
                                    to="/cart"
                                    className="icon-link cart-link"
                                    onClick={() => setNavOpen(false)}
                                >
                                    <BagIcon />
                                    <span className="cart-badge">{cart.total_quantity ?? 0}</span>
                                </Link>

                                {ready && user ? (
                                    <>
                                        <div className="nav-dropdown account-menu">
                                            <span>My Account</span>
                                            <div className="nav-dropdown-menu">
                                                <Link to="/dashboard" onClick={() => setNavOpen(false)}>Dashboard</Link>
                                                <Link to="/orders" onClick={() => setNavOpen(false)}>Orders History</Link>
                                                <Link to="/favourites" onClick={() => setNavOpen(false)}>Favourites</Link>
                                            </div>
                                        </div>
                                        <button type="button" className="logout-button" onClick={handleLogout}>
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <div className="nav-dropdown account-menu">
                                        <Link to="/login" className="auth-split" onClick={() => setNavOpen(false)}>
                                            Login / Register
                                        </Link>
                                        <div className="nav-dropdown-menu">
                                            <Link to="/login" onClick={() => setNavOpen(false)}>Login</Link>
                                            <Link to="/register" onClick={() => setNavOpen(false)}>Register</Link>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="site-main">
                <Outlet />
            </main>

            <footer className="site-footer">
                <div className="footer-top">
                    <div>
                        <Link to="/" className="logo">NOVA</Link>
                        <ul>
                            <li><span className="muted">Address :</span> HKCT Learning Centre, Kwun Tong, Hong Kong</li>
                            <li><span className="muted">E-mail :</span> nova@info.com</li>
                            <li><span className="muted">Phone :</span> (+852) 1234-5678</li>
                        </ul>
                    </div>
                    <div>
                        <h3>Useful Links</h3>
                        <ul>
                            <li><Link to="/faqs">FAQ</Link></li>
                            <li><Link to="/payment-info">Payment Policy</Link></li>
                            <li><Link to="/shipping-info">Shipping Policy</Link></li>
                            <li><Link to="/return-info">Returns Policy</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3>Subscribe To Our Newsletter</h3>
                        <form className="subscribe-form" onSubmit={handleSubscribe}>
                            <input type="email" name="email" required placeholder="Your Email Address" />
                            <button type="submit" aria-label="Subscribe">→</button>
                        </form>
                        {subscribeNote && <p className="muted">{subscribeNote}</p>}
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>© 2026 NOVA Fashion All Right Reserved</p>
                </div>
            </footer>
            {subscribeOpen && (
                <div className="subscribe-modal" role="dialog" aria-labelledby="subscribe-title">
                    <div className="subscribe-modal-card">
                        <h2 id="subscribe-title">Subscribe Now</h2>
                        <p>Stay updated on all that&apos;s new and noteworthy.</p>
                        <form className="stack-form" onSubmit={handleSubscribe}>
                            <label>
                                Email
                                <input type="email" name="email" required placeholder="Enter Email Address" />
                            </label>
                            <button type="submit" className="primary-button">Notify me</button>
                        </form>
                        {subscribeNote && <p className="muted">{subscribeNote}</p>}
                        <button type="button" className="text-button" onClick={dismissSubscribe}>
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
