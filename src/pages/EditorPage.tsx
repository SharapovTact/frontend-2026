import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { App } from '../components/App/App'
import { createPresentation } from '../functions/presentation'
import { addSlide } from '../functions/slide'
import { generateId } from '../functions/common'
import { getAuth } from '../services/auth'
import { getSavedActiveSlide } from '../services/activeSlide'
import { readDraft } from '../services/presentationDraft'
import { store } from '../store'
import { useAppDispatch } from '../store/hooks'
import { setActiveSlide, setPresentation } from '../store/slices/presentationSlice'
import { fetchPresentation } from '../store/slices/serverSlice'
import styles from './EditorPage.module.css'
import { Toast } from '../components/Toast/Toast'

function EditorPage() {
    const { id } = useParams<{ id: string }>()
    const location = useLocation()
    const dispatch = useAppDispatch()
    const previousIdRef = useRef(id)

    const [isLoading, setIsLoading] = useState(true)
    const [showLoadingToast, setShowLoadingToast] = useState(true)
    const [showErrorToast, setShowErrorToast] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [restoredDraft, setRestoredDraft] = useState(false)

    useEffect(() => {
        const previousId = previousIdRef.current
        previousIdRef.current = id

        if (!previousId && id && store.getState().presentation.presentation?.id === id) {
            return
        }

        let isCancelled = false

        const loadPresentation = async () => {
            setIsLoading(true)
            setShowLoadingToast(true)
            setShowErrorToast(true)
            setError(null)

            try {
                let importedPresentation: Presentation | undefined

                if (!id) {
                    const state = location.state as {
                        importedPresentation?: Presentation
                    } | null

                    importedPresentation = state?.importedPresentation
                }

                const user = getAuth()
                const draft = user && !importedPresentation ? readDraft(user.id, id ?? '') : null
                let presentation: Presentation

                if (draft) {
                    presentation = draft
                } else if (id) {
                    presentation = await dispatch(fetchPresentation(id)).unwrap()
                } else if (importedPresentation) {
                    presentation = importedPresentation
                } else {
                    presentation = createPresentation('Новая презентация', '')
                    presentation = addSlide(presentation, generateId())
                }

                if (!isCancelled) {
                    const activeSlide = getSavedActiveSlide(presentation)
                    setRestoredDraft(Boolean(draft))
                    dispatch(setPresentation(presentation))
                    if (activeSlide) {
                        dispatch(setActiveSlide(activeSlide.id))
                    }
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
    }, [id, dispatch, location.state])

    if (isLoading) {
        return (
            <main>
                <div>Загрузка...</div>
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

    if (error) {
        return (
            <main className={styles.statusPage}>
                <section className={styles.statusCard}>
                    <p className={styles.error}>{error}</p>
                    <Link className={styles.backButton} to="/">
                        К списку презентаций
                    </Link>
                </section>
                {showErrorToast && (
                    <Toast
                        message={error}
                        type="error"
                        onClose={() => setShowErrorToast(false)}
                    />
                )}
            </main>
        )
    }

    return <App restoredDraft={restoredDraft} />
}

export { EditorPage }
