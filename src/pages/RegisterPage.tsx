import { useState, type SubmitEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ClientResponseError } from 'pocketbase'
import { isAuthenticated, register } from '../services/auth'
import { RegisterSchema } from '../schemas/auth'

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
                        minLength={8}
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
