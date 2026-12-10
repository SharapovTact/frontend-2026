import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { deletePresentation, getPresentations } from '../services/presentation'
import { logout } from '../services/auth'

function PresentationsPage() {
    const navigate = useNavigate()

    const [presentations, setPresentations] = useState<Presentation[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadPresentations = useCallback(async () => {
        setIsLoading(true)
        setError(null)
        try {
            const loadedPresentations = await getPresentations()
            setPresentations(loadedPresentations)
        } catch {
            setError('Не удалось загрузить презентации')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        void loadPresentations()
    }, [loadPresentations])

    const handleDelete = async (id: string) => {
        const shouldDelete = window.confirm('Удалить презентацию?')

        if (!shouldDelete) {
            return
        }

        try {
            await deletePresentation(id)
            setPresentations((currentPresentations) => {
                return currentPresentations.filter((presentation) => {
                    return presentation.id !== id
                })
            })
        } catch {
            setError('Не удалось удалить презентацию')
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login', { replace: true })
    }

    if (isLoading) {
        return <div style={{ padding: 24 }}>Загрузка...</div>
    }

    return (
        <main style={{ height: '100%', overflow: 'auto', padding: 24 }}>
            <h1>Мои презентации</h1>

            <div>
                <Link to="/editor">Создать новую</Link>
                <button type="button" onClick={handleLogout}>
                    Выйти
                </button>
            </div>

            {error && (
                <div>
                    <p>{error}</p>
                    <button type="button" onClick={loadPresentations}>
                        Повторить
                    </button>
                </div>
            )}

            {presentations.length === 0 ? (<p>Презентаций пока нет</p>) : (
                <ul>
                    {presentations.map((presentation) => {
                        return (
                            <li key={presentation.id}>
                                <Link to={`/editor/${presentation.id}`}>
                                    {presentation.name}
                                </Link>

                                {' '}

                                <Link to={`/view/${presentation.id}`}>
                                    Просмотр
                                </Link>

                                {' '}

                                <button
                                    type="button"
                                    onClick={() => {
                                        void handleDelete(presentation.id)
                                    }}
                                >
                                    Удалить
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </main>
    )
}

export { PresentationsPage }