import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, } from 'react-router-dom'
import { isAuthenticated, login } from '../services/auth'
import { LoginSchema } from '../schemas/auth'

type LoginLocationState = {
    from?: {
        pathname?: string
    }
}

function LoginPage() {
    const navigate = useNavigate()
    const location = useLocation()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    if (isAuthenticated()) {
        return <Navigate to="/" replace />
    }

    const validateSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const result = LoginSchema.safeParse({ email, password })
        if (!result.success) {
            setError(result.error.issues[0]?.message ?? 'Проверьте введённые данные')
            return
        }

        setIsLoading(true)

        try {
            await login(result.data.email, result.data.password)

            const state = location.state as LoginLocationState | null
            const redirectPath = state?.from?.pathname ?? '/'

            navigate(redirectPath, { replace: true })
        } catch {
            setError('Неверный email или пароль')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main style={{ padding: 24 }}>
            <h1>Вход</h1>

            <form onSubmit={validateSubmit}>
                <div>
                    <label htmlFor="login-email">Email</label>
                    <input
                        id="login-email"
                        type="email"
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value)
                        }}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="login-password">Пароль</label>
                    <input
                        id="login-password"
                        type="password"
                        value={password}
                        onChange={(event) => {
                            setPassword(event.target.value)
                        }}
                        minLength={6}
                        required
                    />
                </div>

                {error && <p>{error}</p>}

                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Вход...' : 'Войти'}
                </button>
            </form>

            <Link to="/register">Создать аккаунт</Link>
        </main>
    )
}

export { LoginPage }
