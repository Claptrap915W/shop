import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function LoginPage() {
    const { login } = useAuth()
    const { refresh } = useCart()
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState(null)
    const [submitting, setSubmitting] = useState(false)

    const next = searchParams.get('next') || '/'

    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitting(true)
        setError(null)
        try {
            await login(username, password)
            await refresh()
            navigate(next.startsWith('/') ? next : '/')
        } catch (err) {
            setError(err.status === 401 ? 'Invalid username or password.' : err.message)
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-card">
            <h1>Login</h1>
            <form onSubmit={handleSubmit} className="stack-form">
                <label>
                    Username
                    <input
                        name="username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                    />
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        name="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </label>
                {error && <p className="page-status error">{error}</p>}
                <button type="submit" className="primary-button" disabled={submitting}>
                    {submitting ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
            <p>Need an account? <Link to="/register">Register here</Link></p>
        </section>
    )
}
