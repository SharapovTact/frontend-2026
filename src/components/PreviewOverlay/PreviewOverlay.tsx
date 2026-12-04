import type { Presentation } from '../../types/presentation'
import { SlidePreview } from '../SlidePreview/SlidePreview'
import { useAppSelector } from '../../store/hooks'
import styles from './PreviewOverlay.module.css'
import { getActiveSlide } from '../../store/slices/selectors'

type PreviewOverlayProps = {
    presentation: Presentation
    onClose: () => void
}

function PreviewOverlay({ presentation, onClose }: PreviewOverlayProps) {
    const activeSlide = useAppSelector(getActiveSlide) ?? undefined

    if (!activeSlide) {
        return null
    }

    return (
        <div className={styles.overlay}>
            <button
                className={styles.closeButton}
                onClick={onClose}
            >
                Закрыть превью
            </button>

            <div className={styles.slideWrapper}>
                <SlidePreview slide={activeSlide} />
            </div>
        </div>
    )
}

export { PreviewOverlay }