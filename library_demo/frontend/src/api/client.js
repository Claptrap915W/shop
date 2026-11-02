/*
WORKED：對應 shop 的 src/api/client.js—— apiFetch（簡單 GET）跟 shelfFetch
（帶 CSRF／帶 cookie／能处理 204）兩套包裝。前端頁面不要直接用 fetch()，
統一從這裡導出的函式叫。
*/

const BASE_URL = import.meta.env.VITE_API_URL

async function apiFetch(path, signal) {
  const response = await fetch(`${BASE_URL}${path}`, { signal })
  if (!response.ok) {
    let detail = ''
    try {
      const body = await response.json()
      detail = body.detail ?? JSON.stringify(body)
    } catch {
      detail = response.statusText
    }
    throw new Error(`API ${response.status}: ${detail}`)
  }
  return response.json()
}

export function getGenres() {
  return apiFetch('/genres/')
}

export function getBooks({ page, genre, q } = {}) {
  const params = new URLSearchParams()
  if (page) params.set('page', String(page))
  if (genre) params.set('genre', genre)
  if (q) params.set('q', q)
  const query = params.toString()
  return apiFetch(`/books/${query ? `?${query}` : ''}`)
}

export function getBook(slug, signal) {
  return apiFetch(`/books/${slug}/`, signal)
}

function getCsrfToken() {
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

async function shelfFetch(path, { method = 'GET', body, signal } = {}) {
  const headers = {}
  if (body != null) headers['Content-Type'] = 'application/json'
  if (method !== 'GET' && method !== 'HEAD') headers['X-CSRFToken'] = getCsrfToken()

  const response = await fetch(`${BASE_URL}${path}`, {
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

  if (response.status === 204) return null
  return response.json()
}

export function getShelf(signal) {
  return shelfFetch('/shelf/', { signal })
}

export function addToShelf(copyId, signal) {
  return shelfFetch('/shelf/items/', { method: 'POST', body: { copy_id: copyId }, signal })
}

export function removeFromShelf(copyId, signal) {
  return shelfFetch(`/shelf/items/${copyId}/`, { method: 'DELETE', signal })
}
