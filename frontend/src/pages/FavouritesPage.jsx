import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFavourites } from '../api/client'
import { AccountLayout } from '../layout/AccountSidebar'

export default function FavouritesPage() {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        getFavourites(controller.signal)
            .then((data) => setItems(Array.isArray(data) ? data : []))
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
                <p className="page-status">Loading favourites…</p>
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
            <h1>Favourites</h1>
            {items.length === 0 ? (
                <p>No favourites yet. <Link to="/products">Browse the shop</Link></p>
            ) : (
                <ul className="product-grid">
                    {items.map((product) => (
                        <li key={product.id}>
                            <Link to={`/products/${product.slug}`} className="product-card">
                                {product.image ? (
                                    <img src={product.image} alt={product.name} />
                                ) : (
                                    <div className="image-placeholder" aria-hidden="true">No image</div>
                                )}
                                <h3>{product.name}</h3>
                                {product.category && <p className="muted">{product.category.name}</p>}
                                <p>HK$ {product.base_price}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </AccountLayout>
    )
}
