import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { isAuthenticated, login } from '../services/auth'
import { LoginSchema } from '../schemas/auth'
import styles from './LoginPage.module.css'
import { Toast } from '../components/Toast/Toast'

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
    const [showLoadingToast, setShowLoadingToast] = useState(true)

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
        setShowLoadingToast(true)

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
        <main className={styles.page}>
            <section className={styles.card}>
                <h1 className={styles.heading}>Вход</h1>
                <p className={styles.description}>
                    Войдите, чтобы продолжить работу с презентациями.
                </p>

                <form className={styles.form} onSubmit={validateSubmit}>
                    {isLoading && showLoadingToast && (
                        <Toast
                            message="Выполняется вход..."
                            type="info"
                            onClose={() => setShowLoadingToast(false)}
                        />
                    )}
                    <label className={styles.field} htmlFor="login-email">
                        Email
                        <input
                            className={styles.input}
                            id="login-email"
                            type="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value)
                            }}
                            required
                        />
                    </label>

                    <label className={styles.field} htmlFor="login-password">
                        Пароль
                        <input
                            className={styles.input}
                            id="login-password"
                            type="password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value)
                            }}
                            minLength={8}
                            required
                        />
                    </label>

                    {error && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}

                    <button
                        className={styles.button}
                        type="submit"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>

                <p className={styles.footer}>
                    Нет аккаунта?{' '}
                    <Link className={styles.link} to="/register">
                        Создать аккаунт
                    </Link>
                </p>
            </section>
        </main>
    )
}

export { LoginPage }
