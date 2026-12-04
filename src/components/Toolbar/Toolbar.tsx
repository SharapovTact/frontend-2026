import type { Presentation } from '../../types/presentation'
import { useAppDispatch } from '../../store/hooks'
import { addSlide, addTextObject, setPreviewMode } from '../../store/slices/presentationSlice'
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
    const { fileInputRef, handleAddPictureClick, handleFileChange } = usePicture()
    const { exportToPdf } = usePdfExport()

    return (
        <header className={styles.toolbar}>
            <div className={styles.title}>
                {presentation.name}
            </div>

            <div className={styles.actions}>
                <button
                    className={styles.button}
                    onClick={onUndo}
                    disabled={!canUndo}>
                    ↩ Отменить
                </button>
                <button
                    className={styles.button}
                    onClick={onRedo}
                    disabled={!canRedo}>
                    ↪ Повторить
                </button>
                <button
                    className={styles.button}
                    onClick={() => {
                        dispatch(addSlide())
                    }}>
                    + Слайд
                </button>
                <button
                    className={styles.button}
                    onClick={() => {
                        dispatch(addTextObject())
                    }}>
                    + Текст
                </button>
                <button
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
                    className={styles.button}
                    onClick={() => {
                        exportToPdf(presentation)
                    }}>
                    Экспорт PDF
                </button>
                <button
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