import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getStaffProducts } from '../../api/client'

export default function StaffProductListPage(){
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const controller = new AbortController()
        setLoading(true)
        setError(null)

        getStaffProducts({signal: controller.signal })
        .then((data) => setProducts(data.results ?? []))
        .catch((err) => {
            if (err.name === 'AbortError') return
            if (err.status === 403){
                setError('需要 staff 權限才能查看商品（請用 staff 帳號登入）')
            } else {
                setError(err.message)
            }
        })
        .finally(() => {if (!controller.signal.aborted) setLoading(false)})

        return () => controller.abort()
    }, [])

    if (loading) {
        return (
        <main>
            <h1>店務 · 商品列表</h1>
            <p>載入中…</p>
        </main>
        )
    }
    
    if (error) {
        return (
        <main>
            <h1>店務 · 商品列表</h1>
            <p>錯誤：{error}</p>
        </main>
        )
    }
    
    return (
        <main>
        <h1>店務 · 商品列表</h1>
            {products.length === 0 ? (
                <p>沒有商品</p>
            ) : (
                <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: '1rem' }}>
                {products.map((product) => (
                <li key={product.id}>
                    <Link to={`/staff/products/${product.id}`}>
                    {product.image && (
                        <img
                        src={product.image}
                        alt={product.name}
                        width={200}
                        height={200}
                        style={{ objectFit: 'cover' }}
                        />
                    )}
                    <h2>{product.name}</h2>
                    <p>{product.is_active ? '上架' : '下架'}</p>
                    <p>HK$ {product.base_price}</p>
                    {product.category && (
                        <p>{product.category.name}</p>
                    )}
                    </Link>
                </li>
                ))}
                </ul>
                )}
        </main>
    )
}