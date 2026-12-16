import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ClientResponseError } from 'pocketbase'
import { isAuthenticated, register } from '../services/auth'
import { RegisterSchema } from '../schemas/auth'
import styles from './RegisterPage.module.css'
import { Toast } from '../components/Toast/Toast'

function RegisterPage() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [passwordConfirm, setPasswordConfirm] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [showLoadingToast, setShowLoadingToast] = useState(true)

    if (isAuthenticated()) {
        return <Navigate to="/" replace />
    }

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const result = RegisterSchema.safeParse({
            email,
            password,
            passwordConfirm,
        })
        if (!result.success) {
            setError(result.error.issues[0]?.message ?? 'Проверьте введённые данные')
            return
        }

        setIsLoading(true)
        setShowLoadingToast(true)

        try {
            await register(
                result.data.email,
                result.data.password,
                result.data.passwordConfirm
            )
            navigate('/', { replace: true })
        } catch (error) {
            if (error instanceof ClientResponseError) {
                const fieldErrors = Object.values(error.response.data ?? {})
                const firstFieldError = fieldErrors.find((value) => {
                    return typeof value === 'object' && value !== null && 'message' in value
                })

                if (firstFieldError && 'message' in firstFieldError) {
                    setError(String(firstFieldError.message))
                } else if (error.status === 0) {
                    setError('Не удалось подключиться к PocketBase')
                } else {
                    setError(error.message)
                }
            } else {
                setError('Не удалось зарегистрироваться')
            }
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <main className={styles.page}>
            <section className={styles.card}>
                <h1 className={styles.heading}>Регистрация</h1>
                <p className={styles.description}>
                    Создайте аккаунт, чтобы сохранять презентации.
                </p>

                <form className={styles.form} onSubmit={handleSubmit}>
                    {isLoading && showLoadingToast && (
                        <Toast
                            message="Создаём аккаунт..."
                            type="info"
                            onClose={() => setShowLoadingToast(false)}
                        />
                    )}
                    <label className={styles.field} htmlFor="register-email">
                        Email
                        <input
                            className={styles.input}
                            id="register-email"
                            type="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value)
                            }}
                            required
                        />
                    </label>

                    <label className={styles.field} htmlFor="register-password">
                        Пароль
                        <input
                            className={styles.input}
                            id="register-password"
                            type="password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value)
                            }}
                            minLength={8}
                            required
                        />
                    </label>

                    <label
                        className={styles.field}
                        htmlFor="register-password-confirm"
                    >
                        Повторите пароль
                        <input
                            className={styles.input}
                            id="register-password-confirm"
                            type="password"
                            value={passwordConfirm}
                            onChange={(event) => {
                                setPasswordConfirm(event.target.value)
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
                        {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </button>
                </form>

                <p className={styles.footer}>
                    Уже есть аккаунт?{' '}
                    <Link className={styles.link} to="/login">
                        Войти
                    </Link>
                </p>
            </section>
        </main>
    )
}

export { RegisterPage }
