import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function fieldError(body, field) {
    const value = body?.[field]
    if (Array.isArray(value)) return value.join(' ')
    return value || ''
}

export default function RegisterPage() {
    const { register } = useAuth()
    const { refresh } = useCart()
    const navigate = useNavigate()
    const [form, setForm] = useState({
        username: '',
        email: '',
        password1: '',
        password2: '',
    })
    const [errors, setErrors] = useState({})
    const [submitting, setSubmitting] = useState(false)

    function update(field, value) {
        setForm((prev) => ({ ...prev, [field]: value }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setSubmitting(true)
        setErrors({})
        try {
            await register(form)
            await refresh()
            navigate('/')
        } catch (err) {
            if (err.status === 400 && err.body) {
                setErrors({
                    username: fieldError(err.body, 'username'),
                    email: fieldError(err.body, 'email'),
                    password1: fieldError(err.body, 'password1'),
                    password2: fieldError(err.body, 'password2'),
                    form: err.body.detail || '',
                })
            } else {
                setErrors({ form: err.message })
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <section className="auth-card">
            <h1>Register</h1>
            <form onSubmit={handleSubmit} className="stack-form">
                <label>
                    Username
                    <input
                        name="username"
                        value={form.username}
                        onChange={(event) => update('username', event.target.value)}
                        required
                    />
                    {errors.username && <span className="field-error">{errors.username}</span>}
                </label>
                <label>
                    Email
                    <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={(event) => update('email', event.target.value)}
                        required
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                </label>
                <label>
                    Password
                    <input
                        type="password"
                        name="password1"
                        value={form.password1}
                        onChange={(event) => update('password1', event.target.value)}
                        required
                    />
                    {errors.password1 && <span className="field-error">{errors.password1}</span>}
                </label>
                <label>
                    Confirm password
                    <input
                        type="password"
                        name="password2"
                        value={form.password2}
                        onChange={(event) => update('password2', event.target.value)}
                        required
                    />
                    {errors.password2 && <span className="field-error">{errors.password2}</span>}
                </label>
                {errors.form && <p className="page-status error">{errors.form}</p>}
                <button type="submit" className="primary-button" disabled={submitting}>
                    {submitting ? 'Creating account…' : 'Create account'}
                </button>
            </form>
            <p>Already have an account? <Link to="/login">Login</Link></p>
        </section>
    )
}
