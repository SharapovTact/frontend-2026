import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Presentation } from '../../types/presentation'
import { useAppDispatch } from '../../store/hooks'
import { addSlide, addTextObject, setPreviewMode, updatePresentationName } from '../../store/slices/presentationSlice'
import { savePresentation } from '../../services/presentation'
import { usePicture } from '../Hooks/usePicture'
import styles from './Toolbar.module.css'
import { usePdfExport } from '../Hooks/usePdfExport'

type ToolbarProps = {
    presentation: Presentation
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
}
function Toolbar({ presentation, canUndo, canRedo, onUndo, onRedo }: ToolbarProps) {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const { fileInputRef, handleAddPictureClick, handleFileChange } = usePicture()
    const { exportToPdf } = usePdfExport()
    const [isSaving, setIsSaving] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)
    const [isEditingName, setIsEditingName] = useState(false)
    const [nameDraft, setNameDraft] = useState(presentation.name)

    const handleSave = async () => {
        if (isSaving) {
            return
        }

        setIsSaving(true)
        setSaveError(null)

        try {
            const savedPresentation = await savePresentation(presentation)

            if (!presentation.id) {
                navigate(`/editor/${savedPresentation.id}`, { replace: true })
            }
        } catch (error) {
            setSaveError(
                error instanceof Error
                    ? error.message
                    : 'Не удалось сохранить презентацию'
            )
        } finally {
            setIsSaving(false)
        }
    }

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
                {saveError && <span className={styles.saveError}>{saveError}</span>}
            </div>

            <div className={styles.actions}>
                <button
                    type="button"
                    className={styles.button}
                    onClick={() => {
                        void handleSave()
                    }}
                    disabled={isSaving}
                >
                    {isSaving ? 'Сохранение...' : 'Сохранить'}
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
                    onClick={handleAddPictureClick}>
                    + Картинка
                </button>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleFileChange}
                />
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
