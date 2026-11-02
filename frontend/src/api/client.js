
const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/v1'

async function apiFetch(path, signal){
    const response = await fetch(`${BASE_URL}${path}`, { signal })

    if (!response.ok){
        let detail = ''
        try{
            const body = await response.json()
            detail = body.detail ?? JSON.stringify(body)
        } catch {
            detail = response.statusText
        }
        throw new Error(`API ${response.status}: ${detail}`)
    }

    return response.json()
}

function getCsrfToken() {
    const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)
    return match ? decodeURIComponent(match[1]) : ''
}

async function sessionFetch(path, { method = 'GET', body, signal } = {}){
    const headers = {}
    if (body != null) {
        headers['Content-Type'] = 'application/json'
    }
    if (method !== 'GET' && method !== 'HEAD'){
        headers['X-CSRFToken'] = getCsrfToken()
    }

    const response = await fetch(`${BASE_URL}${path}`,{
        method,
        headers,
        credentials: 'include',
        signal,
        body: body != null ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
        let detail = ''
        let errBody = null
        try {
            errBody = await response.json()
            detail = errBody.detail ?? JSON.stringify(errBody)
        } catch {
            detail = response.statusText || 'no response body'
        }

        const error = new Error(`API ${response.status}: ${detail}`)
        error.status = response.status
        error.body = errBody
        throw error
    }

    if (response.status === 204){
        return null
    }

    return response.json()
}

const cartFetch = sessionFetch

export function getProducts({ page, category, q, min, max} = {}){
    const params = new URLSearchParams()
    if (page) params.set('page', String(page))
    if (category) params.set('category', category)
    if (q) params.set('q', q)
    if (min) params.set('min', min)
    if (max) params.set('max', max)

    const query = params.toString()
    return apiFetch(`/products/${query ? `?${query}` : ''}`)
}

export function getProduct(slug, color, signal){
    const params = new URLSearchParams()
    if (color) params.set('color', color)
    const query = params.toString()
    return apiFetch(`/products/${slug}/${query ? `?${query}` : ''}`, signal)
}

export function getCategories() {
    return apiFetch('/categories/')
}

export function ensureCsrf() {
    return fetch(`${BASE_URL}/csrf/`, { credentials: 'include' })
}

export function getProfile(signal) {
    return sessionFetch('/profile/', { signal })
}

export function login(username, password, signal) {
    return sessionFetch('/auth/login/', {
        method: 'POST',
        body: { username, password },
        signal,
    })
}

export function logout(signal) {
    return sessionFetch('/auth/logout/', { method: 'POST', signal })
}

export function register({ username, email, password1, password2 }, signal) {
    return sessionFetch('/auth/register/', {
        method: 'POST',
        body: { username, email, password1, password2 },
        signal,
    })
}

export function getFavourites(signal) {
    return sessionFetch('/favourites/', { signal })
}

export function toggleFavourite(productId, signal) {
    return sessionFetch(`/favourites/${productId}/`, {
        method: 'POST',
        signal,
    })
}

export function getCart(signal) {
    return cartFetch('/cart/', { signal })
}

export function addToCart(variantId, quantity = 1, signal) {
    return cartFetch('/cart/items/', {
        method: 'POST',
        body: { variant_id: variantId, quantity },
        signal,
    })
}

export function updateCartItem(variantId, quantity, signal) {
    return cartFetch(`/cart/items/${variantId}/`, {
        method: 'PATCH',
        body: { quantity },
        signal,
    })
}

export function removeCartItem(variantId, signal) {
    return cartFetch(`/cart/items/${variantId}/`, {
        method: 'DELETE',
        signal,
    })
}

export function getOrders({ page, signal } = {}) {
    const params = new URLSearchParams()
    if (page) params.set('page', String(page))
    const query = params.toString()
    return sessionFetch(`/orders/${query ? `?${query}` : ''}`, { signal })
}

export function getOrder(orderNo, signal) {
    return sessionFetch(`/orders/${orderNo}/`, { signal })
}

export function checkout(payload, signal) {
    return sessionFetch('/orders/', {
        method: 'POST',
        body: payload,
        signal,
    })
}

async function staffFetch(path, { method = 'GET', body, signal} = {}){
    const headers = {}
    if (body != null){
        headers['Content-Type'] = 'application/json'
    }
    if (method !== 'GET' && method !== 'HEAD'){
        headers['X-CSRFToken'] = getCsrfToken()
    }

    const response = await fetch(`${BASE_URL}${path}`,{
        method,
        headers,
        credentials: 'include',
        signal,
        body: body != null ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
        let detail = ''
        let errBody = null
        try {
            errBody = await response.json()
            detail = errBody.detail ?? JSON.stringify(errBody)
        } catch {
            detail = response.statusText || 'no response body'
        }

        const error = new Error(`API ${response.status}: ${detail}`)
        error.status = response.status
        error.body = errBody
        throw error
    }

    if (response.status === 204){
        return null
    }

    return response.json()
}

export function getStaffOrders({q, page, signal} = {}){
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (page) params.set('page', String(page))
    const query = params.toString()
    return staffFetch(`/staff/orders/${query ? `?${query}` : ''}`, { signal})
}

export function getStaffOrder(orderNo, signal){
    return staffFetch(`/staff/orders/${orderNo}/`, { signal })
}

export function patchStaffOrder(orderNo, patch, signal){
    return staffFetch(`/staff/orders/${orderNo}/`, {
        method: 'PATCH',
        body: patch,
        signal
    })
}

export function getStaffProducts({ page, signal } = {}){
    const params = new URLSearchParams()
    if (page) params.set('page', String(page))

    const query = params.toString()
    return staffFetch(`/staff/products/${query ? `?${query}` : ''}`, { signal })
}

export function getStaffProduct(pk, signal){
    return staffFetch(`/staff/products/${pk}/`, { signal })
}

export function patchStaffProduct(pk, patch, signal){
    return staffFetch(`/staff/products/${pk}/`, {
        method: 'PATCH',
        body: patch,
        signal })
}

export function getStaffVariants({ page, stock_lte, signal } = {}){
    const params = new URLSearchParams()
    if (page) params.set('page', String(page))

    if (stock_lte != null && stock_lte !== ''){
        params.set('stock_lte', String(stock_lte))
    }

    const query = params.toString()
    return staffFetch(`/staff/variants/${query ? `?${query}` : ''}`, { signal })
}

export function getStaffVariant(pk, signal){
    return staffFetch(`/staff/variants/${pk}/`, { signal })
}
export function patchStaffVariant(pk, patch, signal){
    return staffFetch(`/staff/variants/${pk}/`, { method: 'PATCH', body: patch, signal })
}
