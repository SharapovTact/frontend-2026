import {
    useCallback,
    useEffect,
    useState,
} from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { getPresentation } from '../services/presentation'
import { SlidePreview } from '../components/SlidePreview/SlidePreview'

function PreviewPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()

    const [presentation, setPresentation] = useState<Presentation | null>(null)
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isCancelled = false

        const loadPresentation = async () => {
            if (!id) {
                setError('Презентация не найдена')
                setIsLoading(false)
                return
            }

            try {
                const loadedPresentation = await getPresentation(id)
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
    }, [id])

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
        return <div style={{ padding: 24 }}>Загрузка...</div>
    }

    if (error || !presentation) {
        return <div style={{ padding: 24 }}>{error}</div>
    }

    if (presentation.slides.length === 0) {
        return (
            <div style={{ padding: 24 }}>
                <p>В презентации нет слайдов</p>
                <button type="button" onClick={() => navigate('/')}>
                    Закрыть
                </button>
            </div>
        )
    }

    const currentSlide = presentation.slides[currentSlideIndex]

    return (
        <main
            style={{
                position: 'fixed',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#0f172a',
            }}
        >
            <div>
                <SlidePreview slide={currentSlide} />

                <div style={{ marginTop: 16, textAlign: 'center' }}>
                    <button
                        type="button"
                        onClick={goPrevious}
                        disabled={currentSlideIndex === 0}
                    >
                        Назад
                    </button>

                    <span style={{ color: '#ffffff', margin: '0 16px' }}>
                        {currentSlideIndex + 1} / {presentation.slides.length}
                    </span>

                    <button
                        type="button"
                        onClick={goNext}
                        disabled={
                            currentSlideIndex === presentation.slides.length - 1
                        }
                    >
                        Далее
                    </button>

                    <button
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