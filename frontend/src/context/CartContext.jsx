import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { addToCart, getCart, removeCartItem, updateCartItem } from '../api/client'

const CartContext = createContext(null)

export function CartProvider({ children }) {
    const [cart, setCart] = useState({ items: [], total_quantity: 0, total_price: '0.00' })
    const [loading, setLoading] = useState(true)

    const refresh = useCallback(async (signal) => {
        const data = await getCart(signal)
        setCart(data)
        return data
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        refresh(controller.signal)
            .catch((err) => {
                if (err.name === 'AbortError') return
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false)
            })
        return () => controller.abort()
    }, [refresh])

    const value = useMemo(() => ({
        cart,
        loading,
        refresh,
        async add(variantId, quantity = 1) {
            const result = await addToCart(variantId, quantity)
            await refresh()
            return result
        },
        async update(variantId, quantity) {
            const result = await updateCartItem(variantId, quantity)
            await refresh()
            return result
        },
        async remove(variantId) {
            await removeCartItem(variantId)
            await refresh()
        },
    }), [cart, loading, refresh])

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used inside CartProvider')
    }
    return context
}
