import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getFavourites, getProduct, getProducts, toggleFavourite } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function ProductDetailPage(){
    const { slug } = useParams()
    const [searchParams] = useSearchParams()
    const colorSlug = searchParams.get('color')
    const location = useLocation()
    const navigate = useNavigate()
    const { user, refreshUser } = useAuth()
    const { add } = useCart()

    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [selectedSize, setSelectedSize] = useState(null)
    const [cartMessage, setCartMessage] = useState(null)
    const [adding, setAdding] = useState(false)
    const [isFavourite, setIsFavourite] = useState(false)
    const [toggling, setToggling] = useState(false)
    const [favMessage, setFavMessage] = useState(null)
    const [activeImage, setActiveImage] = useState(null)
    const [related, setRelated] = useState([])

    useEffect(() => {
        const controller = new AbortController()

        setError(null)
        if (!product) setLoading(true)

        getProduct(slug, colorSlug || undefined, controller.signal)
            .then((data) => {
                setProduct(data)
                setActiveImage(data.image || data.images?.[0]?.image || null)
                setSelectedSize((prev) =>
                    data.current_color_variants?.some((v) => v.size === prev)
                        ? prev
                        : data.current_variant?.size ?? null
                )
            })
            .catch((err) => {
                if (err.name === 'AbortError') return
                setError(err.message)
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })

        return () => controller.abort()
    }, [slug, colorSlug])

    useEffect(() => {
        if (!user || !product?.id) {
            setIsFavourite(false)
            return
        }

        const controller = new AbortController()
        getFavourites(controller.signal)
            .then((items) => {
                if (!controller.signal.aborted) {
                    setIsFavourite(items.some((item) => item.id === product.id))
                }
            })
            .catch((err) => {
                if (err.name === 'AbortError') return
            })

        return () => controller.abort()
    }, [user, product?.id])

    useEffect(() => {
        if (!product?.category?.slug) {
            setRelated([])
            return
        }
        let cancelled = false
        getProducts({ category: product.category.slug })
            .then((data) => {
                if (cancelled) return
                const items = (data.results ?? []).filter((item) => item.slug !== product.slug)
                setRelated(items.slice(0, 3))
            })
            .catch(() => {
                if (!cancelled) setRelated([])
            })
        return () => {
            cancelled = true
        }
    }, [product?.category?.slug, product?.slug])

    const colors = product
        ? Array.from(
            new Map(
                product.variants.map((v) => [v.color.id, v.color])
            ).values()
        )
        : []

    const sizeVariants = product?.current_color_variants ?? []
    const selectedVariant = sizeVariants.find((v) => v.size === selectedSize) ?? null

    async function handleAddToCart(){
        if (!selectedVariant?.in_stock) {
            setCartMessage('Please choose an in-stock size.')
            return
        }

        setAdding(true)
        setCartMessage(null)
        try {
            const data = await add(selectedVariant.id, 1)
            setCartMessage(`Added to cart (${data.quantity} of this item).`)
        } catch (err) {
            if (err.status === 409 && err.body?.available != null){
                setCartMessage(`Only ${err.body.available} left in stock.`)
            } else {
                setCartMessage(err.message)
            }
        } finally {
            setAdding(false)
        }
    }

    function goLogin() {
        const next = `${location.pathname}${location.search}`
        navigate(`/login?next=${encodeURIComponent(next)}`)
    }

    async function handleToggleFavourite() {
        if (!user) {
            goLogin()
            return
        }

        setToggling(true)
        setFavMessage(null)
        try {
            const data = await toggleFavourite(product.id)
            setIsFavourite(data.status === 'added')
            setFavMessage(
                data.status === 'added'
                    ? 'Added to favourites.'
                    : 'Removed from favourites.'
            )
            await refreshUser()
        } catch (err) {
            if (err.status === 403) {
                goLogin()
                return
            }
            setFavMessage(err.message)
        } finally {
            setToggling(false)
        }
    }

    if (loading) {
        return (
            <main>
                <p><Link to="/products">← Back to shop</Link></p>
                <p className="page-status">Loading…</p>
            </main>
        )
    }
    if (error) {
        return (
            <main>
                <p><Link to="/products">← Back to shop</Link></p>
                <p className="page-status error">{error}</p>
            </main>
        )
    }
    if (!product) return null

    const gallery = []
    if (product.image) {
        gallery.push({ id: 'cover', image: product.image, alt_text: product.name })
    }
    for (const image of product.images ?? []) {
        if (!gallery.some((item) => item.image === image.image)) {
            gallery.push(image)
        }
    }
    const shownImage = activeImage || gallery[0]?.image

    return (
        <article className="product-detail">
            <nav className="breadcrumb">
                <Link to="/">Home</Link>
                {' / '}
                <Link to="/products">Shop</Link>
                {product.category?.slug && (
                    <>
                        {' / '}
                        <Link to={`/products?category=${product.category.slug}`}>{product.category.name}</Link>
                    </>
                )}
                {' / '}
                <span>{product.name}</span>
            </nav>
            <div className="detail-grid">
                <div className="detail-gallery">
                    {shownImage ? (
                        <img src={shownImage} alt={product.name} />
                    ) : (
                        <div className="image-placeholder">No image</div>
                    )}
                    {gallery.length > 1 && (
                        <ul className="detail-thumbs">
                            {gallery.map((image) => (
                                <li key={image.id}>
                                    <button
                                        type="button"
                                        className={image.image === shownImage ? 'active' : ''}
                                        onClick={() => setActiveImage(image.image)}
                                    >
                                        <img src={image.image} alt={image.alt_text || product.name} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <div>
                    <h1>{product.name}</h1>
                    <p className="price">HK$ {selectedVariant?.price ?? product.base_price}</p>
                    {product.description && <p>{product.description}</p>}

                    <h2>Colour</h2>
                    <ul className="option-row">
                        {colors.map((color) => (
                            <li key={color.id}>
                                <Link
                                    to={`/products/${product.slug}?color=${color.slug}`}
                                    className={`colour-option${color.slug === product.current_variant?.color.slug ? ' active' : ''}`}
                                >
                                    {color.hex_code && (
                                        <span className="swatch" style={{ background: color.hex_code }} />
                                    )}
                                    {color.name}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <h2>Size</h2>
                    <ul className="option-row">
                        {sizeVariants.map((variant) => (
                            <li key={variant.id}>
                                <button
                                    type="button"
                                    disabled={!variant.in_stock}
                                    onClick={() => setSelectedSize(variant.size)}
                                    className={`size-option${variant.size === selectedSize ? ' active' : ''}`}
                                >
                                    {variant.size}
                                    {!variant.in_stock && ' (sold out)'}
                                </button>
                            </li>
                        ))}
                    </ul>

                    <button
                        type="button"
                        className="primary-button add-to-cart"
                        disabled={!selectedVariant?.in_stock || adding}
                        onClick={handleAddToCart}
                    >
                        {adding ? 'Adding…' : 'Add to cart'}
                    </button>
                    <button
                        type="button"
                        className="text-button fav-toggle"
                        disabled={toggling}
                        onClick={handleToggleFavourite}
                    >
                        {toggling
                            ? 'Saving…'
                            : isFavourite
                                ? '♥ Favourited'
                                : '♡ Favourite'}
                    </button>
                    {cartMessage && <p>{cartMessage}</p>}
                    {favMessage && <p>{favMessage}</p>}
                </div>
            </div>
            {related.length > 0 && (
                <section className="related-block">
                    <h2>Related products</h2>
                    <ul className="product-grid">
                        {related.map((item) => (
                            <li key={item.id}>
                                <Link to={`/products/${item.slug}`} className="product-card">
                                    {item.image ? (
                                        <img src={item.image} alt={item.name} />
                                    ) : (
                                        <div className="image-placeholder">No image</div>
                                    )}
                                    <h3>{item.name}</h3>
                                    <p>HK$ {item.base_price}</p>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </article>
    )
}
