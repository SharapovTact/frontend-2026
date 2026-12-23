import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { useAppDispatch } from '../store/hooks'
import { fetchPresentation } from '../store/slices/serverSlice'
import { SlidePreview } from '../components/SlidePreview/SlidePreview'
import styles from './PreviewPage.module.css'
import { Toast } from '../components/Toast/Toast'

function PreviewPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const dispatch = useAppDispatch()

    const [presentation, setPresentation] = useState<Presentation | null>(null)
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [showLoadingToast, setShowLoadingToast] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isCancelled = false
        setShowLoadingToast(true)

        const loadPresentation = async () => {
            if (!id) {
                setError('Презентация не найдена')
                setIsLoading(false)
                return
            }

            try {
                const loadedPresentation = await dispatch(fetchPresentation(id)).unwrap()
                if (!isCancelled) {
                    setPresentation(loadedPresentation)
                    setCurrentSlideIndex(0)
                }
            } catch {
                if (!isCancelled) {
                    setError('Не удалось загрузить презентацию')
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false)
                }
            }
        }

        void loadPresentation()

        return () => {
            isCancelled = true
        }
    }, [id, dispatch])

    const goNext = useCallback(() => {
        if (!presentation || presentation.slides.length === 0) {
            return
        }

        setCurrentSlideIndex((index) => {
            return Math.min(index + 1, presentation.slides.length - 1)
        })
    }, [presentation])

    const goPrevious = useCallback(() => {
        setCurrentSlideIndex((index) => {
            return Math.max(index - 1, 0)
        })
    }, [])

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowRight' || event.key === ' ') {
                event.preventDefault()
                goNext()
            }

            if (event.key === 'ArrowLeft') {
                goPrevious()
            }

            if (event.key === 'Escape') {
                navigate('/')
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [goNext, goPrevious, navigate])

    if (isLoading) {
        return (
            <main className={styles.statusPage}>
                <div className={styles.statusCard}>Загрузка...</div>
                {showLoadingToast && (
                    <Toast
                        message="Загружаем презентацию..."
                        type="info"
                        onClose={() => setShowLoadingToast(false)}
                    />
                )}
            </main>
        )
    }

    if (error || !presentation) {
        return (
            <main className={styles.statusPage}>
                <section className={styles.statusCard}>
                    <p>{error}</p>
                    <button
                        className={styles.closeButton}
                        type="button"
                        onClick={() => navigate('/')}
                    >
                        К презентациям
                    </button>
                </section>
            </main>
        )
    }

    if (presentation.slides.length === 0) {
        return (
            <div className={styles.statusPage}>
                <section className={styles.statusCard}>
                    <p>В презентации нет слайдов</p>
                    <button
                        className={styles.closeButton}
                        type="button"
                        onClick={() => navigate('/')}
                    >
                        Закрыть
                    </button>
                </section>
            </div>
        )
    }

    const currentSlide = presentation.slides[currentSlideIndex]

    return (
        <main className={styles.previewPage}>
            <div className={styles.previewContent}>
                <SlidePreview slide={currentSlide} />

                <div className={styles.controls}>
                    <button
                        className={styles.button}
                        type="button"
                        onClick={goPrevious}
                        disabled={currentSlideIndex === 0}
                    >
                        Назад
                    </button>

                    <span className={styles.slideCount}>
                        {currentSlideIndex + 1} / {presentation.slides.length}
                    </span>

                    <button
                        className={styles.button}
                        type="button"
                        onClick={goNext}
                        disabled={
                            currentSlideIndex === presentation.slides.length - 1
                        }
                    >
                        Далее
                    </button>

                    <button
                        className={styles.closeButton}
                        type="button"
                        onClick={() => {
                            navigate('/')
                        }}
                    >
                        Закрыть
                    </button>
                </div>
            </div>
        </main>
    )
}

export { PreviewPage }
