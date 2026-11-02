import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getCategories, getProducts } from '../api/client'

const PRICE_MAX = 300
const PAGE_SIZE = 6

function buildQuery(params, updates) {
    const next = new URLSearchParams(params)
    Object.entries(updates).forEach(([key, value]) => {
        if (value == null || value === '') next.delete(key)
        else next.set(key, String(value))
    })
    if (updates.category !== undefined || updates.q !== undefined || updates.max !== undefined || updates.min !== undefined) {
        if (updates.page === undefined) next.delete('page')
    }
    const query = next.toString()
    return query ? `/products?${query}` : '/products'
}

export default function ProductListPage() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const category = searchParams.get('category') || ''
    const q = searchParams.get('q') || ''
    const min = searchParams.get('min') || ''
    const max = searchParams.get('max') || ''
    const page = searchParams.get('page') || ''

    const [products, setProducts] = useState([])
    const [count, setCount] = useState(0)
    const [nextPage, setNextPage] = useState(null)
    const [previousPage, setPreviousPage] = useState(null)
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [maxDraft, setMaxDraft] = useState(max)

    useEffect(() => {
        setMaxDraft(max)
    }, [max])

    useEffect(() => {
        getCategories()
            .then((data) => setCategories(Array.isArray(data) ? data : []))
            .catch(() => setCategories([]))
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        setError(null)

        getProducts({
            page: page || undefined,
            category: category || undefined,
            q: q || undefined,
            min: min || undefined,
            max: max || undefined,
        })
            .then((data) => {
                setProducts(data.results ?? [])
                setCount(data.count ?? 0)
                setNextPage(data.next)
                setPreviousPage(data.previous)
            })
            .catch((err) => {
                if (err.name === 'AbortError') return
                setError(err.message)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [category, q, min, max, page])

    const currentPage = Number(page || 1)
    const sliderValue = maxDraft === '' ? PRICE_MAX : Number(maxDraft) || 0
    const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))

    return (
        <section className="shop-layout">
            <aside className="filters">
                <h2>Category</h2>
                <ul>
                    <li>
                        <Link to={buildQuery(searchParams, { category: '' })} className={!category ? 'active' : ''}>
                            All
                        </Link>
                    </li>
                    {categories.map((cat) => (
                        <li key={cat.id}>
                            <Link
                                to={buildQuery(searchParams, { category: cat.slug })}
                                className={category === cat.slug ? 'active' : ''}
                            >
                                {cat.name} ({cat.total_product_count})
                            </Link>
                            {cat.children?.length > 0 && (
                                <ul>
                                    {cat.children.map((child) => (
                                        <li key={child.id}>
                                            <Link
                                                to={buildQuery(searchParams, { category: child.slug })}
                                                className={category === child.slug ? 'active' : ''}
                                            >
                                                {child.name} ({child.sub_product_count})
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </li>
                    ))}
                </ul>

                <h2>Price Range</h2>
                <form
                    className="price-filter"
                    onSubmit={(event) => {
                        event.preventDefault()
                        navigate(buildQuery(searchParams, { max: maxDraft || String(PRICE_MAX), min: min || '0' }))
                    }}
                >
                    <label>
                        <input
                            className="price-slider"
                            type="range"
                            min="0"
                            max={PRICE_MAX}
                            value={sliderValue}
                            onChange={(event) => setMaxDraft(event.target.value)}
                        />
                    </label>
                    <p className="price-range-label">$0 - ${sliderValue}</p>
                    <button type="submit">Apply</button>
                    <Link to="/products">Reset</Link>
                </form>
            </aside>

            <div>
                <h1>{q ? `Search results for “${q}”` : 'Shop List'}</h1>
                <p className="muted">Showing {products.length} of {count} results</p>

                {loading && <p className="page-status">Loading…</p>}
                {error && <p className="page-status error">{error}</p>}
                {!loading && !error && products.length === 0 && (
                    <p className="page-status">No products yet.</p>
                )}

                <ul className="product-grid">
                    {products.map((product) => (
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

                {(count > PAGE_SIZE || nextPage || previousPage) && (
                    <nav className="pagination" aria-label="Pagination">
                        {Array.from({ length: totalPages }, (_, index) => {
                            const pageNumber = index + 1
                            if (pageNumber === currentPage) {
                                return (
                                    <span key={pageNumber} className="current">
                                        {pageNumber}
                                    </span>
                                )
                            }
                            return (
                                <Link
                                    key={pageNumber}
                                    to={buildQuery(searchParams, { page: pageNumber })}
                                >
                                    {pageNumber}
                                </Link>
                            )
                        })}
                    </nav>
                )}
            </div>
        </section>
    )
}
