import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Presentation } from '../../types/presentation'
import { useAppDispatch } from '../../store/hooks'
import {
    addSlide,
    addTextObject,
    setPresentationId,
    setPreviewMode,
    updatePresentationName,
} from '../../store/slices/presentationSlice'
import useAutoSave from '../../hooks/useAutoSave'
import styles from './Toolbar.module.css'
import { usePdfExport } from '../Hooks/usePdfExport'
import { Toast } from '../Toast/Toast'

const MIN_SAVING_TOAST_TIME = 1000

type ToastState = {
    message: string
    type: 'success' | 'error' | 'info'
} | null

type ToolbarProps = {
    presentation: Presentation
    restoredDraft: boolean
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
    onAddPicture: () => void
    isUploadingPicture: boolean
}
function Toolbar({
    presentation,
    restoredDraft,
    canUndo,
    canRedo,
    onUndo,
    onRedo,
    onAddPicture,
    isUploadingPicture,
}: ToolbarProps) {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { exportToPdf } = usePdfExport()
    const [isEditingName, setIsEditingName] = useState(false)
    const [nameDraft, setNameDraft] = useState(presentation.name)
    const [toast, setToast] = useState<ToastState>(null)
    const savingToastStartedAt = useRef<number | null>(null)

    const handleSaved = useCallback((savedPresentation: Presentation) => {
        if (savedPresentation.id !== presentation.id) {
            dispatch(setPresentationId(savedPresentation.id))
            navigate(`/editor/${savedPresentation.id}`, { replace: true })
        }
    }, [dispatch, navigate, presentation.id])

    const { status, triggerSave } = useAutoSave({
        presentation,
        restoredDraft,
        onSaved: handleSaved,
    })

    useEffect(() => {
        const now = performance.now()

        if (status === 'saving' || (status === 'saved' && savingToastStartedAt.current === null)) {
            savingToastStartedAt.current = now
            setToast({
                message: 'Сохраняем презентацию...',
                type: 'info',
            })
        }

        if (status === 'saved') {
            const elapsed = now - (savingToastStartedAt.current ?? now)
            const wait = Math.max(0, MIN_SAVING_TOAST_TIME - elapsed)
            const timer = window.setTimeout(() => {
                savingToastStartedAt.current = null
                setToast({
                    message: 'Презентация сохранена',
                    type: 'success',
                })
            }, wait)

            return () => window.clearTimeout(timer)
        } else if (status === 'error') {
            savingToastStartedAt.current = null
            setToast({
                message: 'Не удалось сохранить презентацию',
                type: 'error',
            })
        }
    }, [status])

    return (
        <header className={styles.toolbar}>
            <div className={styles.title}>
                <Link to="/" className={styles.button}>
                    К презентациям
                </Link>
                {isEditingName ? (
                    <input
                        className={styles.nameInput}
                        aria-label="Название презентации"
                        value={nameDraft}
                        maxLength={200}
                        autoFocus
                        onChange={(event) => setNameDraft(event.target.value)}
                        onBlur={() => {
                            const name = nameDraft.trim()
                            setIsEditingName(false)

                            if (name && name !== presentation.name) {
                                dispatch(updatePresentationName(name))
                            }
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault()
                                event.currentTarget.blur()
                            }

                            if (event.key === 'Escape') {
                                event.preventDefault()
                                setNameDraft(presentation.name)
                                setIsEditingName(false)
                            }
                        }}
                    />
                ) : (
                    <span
                        className={styles.name}
                        title="Дважды щёлкните, чтобы изменить название"
                        onDoubleClick={() => {
                            setNameDraft(presentation.name)
                            setIsEditingName(true)
                        }}
                    >
                        {presentation.name}
                    </span>
                )}
            </div>

            {toast && (
                <Toast
                    key={`${toast.type}-${toast.message}`}
                    {...toast}
                    autoClose={toast.type !== 'info'}
                    onClose={() => setToast(null)}
                />
            )}

            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.button}
                    onClick={triggerSave}
                    disabled={status === 'saving'}
                    title="Сохранить сейчас"
                >
                    Сохранить
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={onUndo}
                    disabled={!canUndo}>
                    ↩ Отменить
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={onRedo}
                    disabled={!canRedo}>
                    ↪ Повторить
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                        dispatch(addSlide())
                    }}>
                    + Слайд
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                        dispatch(addTextObject())
                    }}>
                    + Текст
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={onAddPicture}
                    disabled={isUploadingPicture || presentation.slides.length === 0}
                >
                    {isUploadingPicture ? 'Загрузка изображения...' : '+ Картинка'}
                </button>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                        exportToPdf(presentation)
                    }}>
                    Экспорт PDF
                </button>
                <button
                    type="button"
                    className={`${styles.button} ${styles.primaryButton}`}
                    onClick={() => {
                        dispatch(setPreviewMode(true))
                    }}
                >
                    Превью
                </button>
            </div>
        </header>
    )
}

export { Toolbar }
