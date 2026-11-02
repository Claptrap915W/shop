import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ensureCsrf, getProfile, login as apiLogin, logout as apiLogout, register as apiRegister } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [ready, setReady] = useState(false)

    async function refreshUser() {
        const profile = await getProfile()
        setUser(profile)
        return profile
    }

    useEffect(() => {
        let cancelled = false

        ;(async () => {
            try {
                await ensureCsrf()
            } catch {
                /* cookie may still exist from a previous visit */
            }
            try {
                const profile = await getProfile()
                if (!cancelled) setUser(profile)
            } catch {
                if (!cancelled) setUser(null)
            } finally {
                if (!cancelled) setReady(true)
            }
        })()

        return () => {
            cancelled = true
        }
    }, [])

    const value = useMemo(() => ({
        user,
        ready,
        refreshUser,
        async login(username, password) {
            await ensureCsrf()
            const data = await apiLogin(username, password)
            await refreshUser()
            return data
        },
        async register(fields) {
            await ensureCsrf()
            const data = await apiRegister(fields)
            await refreshUser()
            return data
        },
        async logout() {
            await ensureCsrf()
            await apiLogout()
            setUser(null)
        },
    }), [user, ready])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider')
    }
    return context
}
