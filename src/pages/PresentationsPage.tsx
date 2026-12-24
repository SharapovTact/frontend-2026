import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { logout } from '../services/auth'
import { getSavedActiveSlide } from '../services/activeSlide'
import { useAppDispatch } from '../store/hooks'
import { clearHistory } from '../store/slices/historySlice'
import { fetchPresentations, removePresentationAsync } from '../store/slices/serverSlice'
import styles from './PresentationsPage.module.css'
import { Toast } from '../components/Toast/Toast'
import { ImportButton } from '../components/ImportButton/ImportButton'
import { ExportButton } from '../components/ExportButton/ExportButton'
import { SlidePreview } from '../components/SlidePreview/SlidePreview'

function PresentationsPage() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const [presentations, setPresentations] = useState<Presentation[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [showLoadingToast, setShowLoadingToast] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const loadPresentations = useCallback(async () => {
        setIsLoading(true)
        setShowLoadingToast(true)
        setError(null)

        try {
            const loadedPresentations = await dispatch(fetchPresentations()).unwrap()
            setPresentations(loadedPresentations)
        } catch {
            setError('Не удалось загрузить презентации')
        } finally {
            setIsLoading(false)
        }
    }, [dispatch])

    useEffect(() => {
        void loadPresentations()
    }, [loadPresentations])

    const handleDelete = async (id: string) => {
        const shouldDelete = window.confirm('Удалить презентацию?')

        if (!shouldDelete) {
            return
        }

        try {
            await dispatch(removePresentationAsync(id)).unwrap()
            dispatch(clearHistory())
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
        return (
            <main className={styles.page}>
                {showLoadingToast && (
                    <Toast
                        message="Загружаем презентации..."
                        type="info"
                        onClose={() => setShowLoadingToast(false)}
                    />
                )}
            </main>
        )
    }

    return (
        <main className={styles.page}>
            <header className={styles.header}>
                <div>
                    <h1 className={styles.heading}>Мои презентации</h1>
                    <p className={styles.subtitle}>
                        Создавайте и редактируйте свои презентации.
                    </p>
                </div>

                <div className={styles.actions}>
                    <Link className={styles.button} to="/editor">
                        + Создать новую
                    </Link>
                    <ImportButton />
                    <button
                        className={styles.secondaryButton}
                        type="button"
                        onClick={handleLogout}
                    >
                        Выйти
                    </button>
                </div>
            </header>

            <section className={styles.content}>
                {error && (
                    <div className={styles.error} role="alert">
                        {error}
                        <button
                            className={styles.retry}
                            type="button"
                            onClick={loadPresentations}
                        >
                            Повторить
                        </button>
                    </div>
                )}

                {presentations.length === 0 ? (
                    <div className={styles.empty}>Презентаций пока нет</div>
                ) : (
                    <ul className={styles.grid}>
                        {presentations.map((presentation) => {
                            const activeSlide = getSavedActiveSlide(presentation)

                            return (
                                <li className={styles.card} key={presentation.id}>
                                    <Link
                                        className={styles.presentationLink}
                                        to={`/editor/${presentation.id}`}
                                    >
                                        {presentation.name}
                                    </Link>
                                    {activeSlide && (
                                        <div className={styles.slidePreview}>
                                            <SlidePreview slide={activeSlide} />
                                        </div>
                                    )}
                                    <div className={styles.cardActions}>
                                        <Link
                                            className={styles.secondaryButton}
                                            to={`/view/${presentation.id}`}
                                        >
                                            Просмотр
                                        </Link>
                                        <ExportButton presentation={presentation} />
                                        <button
                                            className={styles.dangerButton}
                                            type="button"
                                            onClick={() => {
                                                void handleDelete(presentation.id)
                                            }}
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>
        </main>
    )
}

export { PresentationsPage }
