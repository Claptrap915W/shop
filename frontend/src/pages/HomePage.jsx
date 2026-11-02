import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api/client'

const MARQUEE = ['Jacket', 'Jeans', 'Shirts', 'Shorts', 't-shirt']

export default function HomePage() {
    const [products, setProducts] = useState([])
    const [slide, setSlide] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        getProducts()
            .then((data) => setProducts(data.results ?? []))
            .catch((err) => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    const featured = products.slice(0, 3)
    const current = products[slide] ?? null

    function go(delta) {
        if (products.length === 0) return
        setSlide((index) => (index + delta + products.length) % products.length)
    }

    return (
        <section className="home">
            <div className="home-hero">
                <div className="home-hero-copy">
                    {current ? (
                        <div>
                            <h1>{current.name}</h1>
                            <div className="home-hero-price">
                                <span className="muted">Price</span>
                                <span>HK$ {current.base_price}</span>
                            </div>
                            <Link to={`/products/${current.slug}`} className="button-link">
                                VIEW DETAIL
                            </Link>
                        </div>
                    ) : (
                        <div>
                            <h1>NOVA</h1>
                            <p>Everyday pieces you can actually check out.</p>
                            <Link to="/products" className="button-link">Shop now</Link>
                        </div>
                    )}
                </div>
                <div className="home-hero-media">
                    {current?.image ? (
                        <img src={current.image} alt={current.name} />
                    ) : (
                        <div className="image-placeholder" aria-hidden="true">No image</div>
                    )}
                    {products.length > 1 && (
                        <div className="home-hero-controls">
                            <button type="button" onClick={() => go(-1)} aria-label="Previous">‹</button>
                            <button type="button" onClick={() => go(1)} aria-label="Next">›</button>
                        </div>
                    )}
                </div>
            </div>

            <div className="marquee" aria-hidden="true">
                <div className="marquee-track">
                    {[...MARQUEE, ...MARQUEE].map((label, index) => (
                        <span key={`${label}-${index}`}>
                            {label}
                            <i className="marquee-star" />
                        </span>
                    ))}
                </div>
            </div>

            <div className="about-mini">
                <h2>About Nova</h2>
                <p className="muted">Your Style, Quality, Individuality - Redefining Fashion Together.</p>
                <p>
                    At Nova, we create fashion that reflects your unique personality with premium
                    quality, modern style, and authentic individuality. Wear what defines you.
                </p>
            </div>

            <div className="home-inner">
                <h2>Featured</h2>
                {loading && <p className="page-status">Loading…</p>}
                {error && <p className="page-status error">{error}</p>}
                <ul className="product-grid">
                    {featured.map((product) => (
                        <li key={product.id}>
                            <Link to={`/products/${product.slug}`} className="product-card">
                                {product.image ? (
                                    <img src={product.image} alt={product.name} />
                                ) : (
                                    <div className="image-placeholder" aria-hidden="true">No image</div>
                                )}
                                <h3>{product.name}</h3>
                                <p>HK$ {product.base_price}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
