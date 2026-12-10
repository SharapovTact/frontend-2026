import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { isAuthenticated, register } from '../services/auth'

const EMAIL_REGEXP = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function RegisterPage() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirm, setPasswordConfirm] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)

    if (isAuthenticated()) {
        return <Navigate to="/" replace />
    }

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        if (!EMAIL_REGEXP.test(email)) {
            setError('Некорректный email')
            return
        }
        if (password.length < 6) {
            setError('Пароль должен содержать минимум 6 символов')
            return
        }
        if (password !== passwordConfirm) {
            setError('Пароли не совпадают')
            return
        }

        setIsLoading(true)

        try {
            await register(email, password, passwordConfirm)
            navigate('/', { replace: true })
        } catch {
            setError('Не удалось зарегистрироваться')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main style={{ padding: 24 }}>
            <h1>Регистрация</h1>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="register-email">Email</label>
                    <input
                        id="register-email"
                        type="email"
                        value={email}
                        onChange={(event) => {
                            setEmail(event.target.value)
                        }}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="register-password">Пароль</label>
                    <input
                        id="register-password"
                        type="password"
                        value={password}
                        onChange={(event) => {
                            setPassword(event.target.value)
                        }}
                        minLength={6}
                        required
                    />
                </div>

                <div>
                    <label htmlFor="register-password-confirm">
                        Повторите пароль
                    </label>
                    <input
                        id="register-password-confirm"
                        type="password"
                        value={passwordConfirm}
                        onChange={(event) => {
                            setPasswordConfirm(event.target.value)
                        }}
                        minLength={6}
                        required
                    />
                </div>

                {error && <p>{error}</p>}

                <button type="submit" disabled={isLoading}>
                    {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                </button>
            </form>

            <Link to="/login">Уже есть аккаунт</Link>
        </main>
    )
}

export { RegisterPage }