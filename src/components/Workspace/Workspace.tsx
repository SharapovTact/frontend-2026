import { useAppSelector } from '../../store/hooks'
import { getActiveSlide, getIsWrapping } from '../../store/slices/selectors'
import { SlidePreview } from '../SlidePreview/SlidePreview'
import styles from './Workspace.module.css'
import { useDragAndDrop } from '../Hooks/useDragAndDrop'
import { isTypingTarget, useDelete } from '../Hooks/useDelete'
import { useSelect } from '../Hooks/useSelect'
import { useResize } from '../Hooks/useResize'
import type { TextColorPreview } from '../App/App'

type WorkspaceProps = {
    previewBgColor: string | null
    previewTextColor: TextColorPreview
}

function Workspace({ previewBgColor, previewTextColor }: WorkspaceProps) {
    const activeSlide = useAppSelector(getActiveSlide) ?? undefined
    const isResizing = useAppSelector(getIsWrapping)

    const { selectedIds, setSelectedIds, clearSelection } = useSelect({ activeSlide })
    useDelete({
        selectedIds,
        clearSelection,
    })
    const { displaySlide: dragDisplaySlide, handleObjectMouseDown } = useDragAndDrop({
        activeSlide,
        selectedIds,
        setSelectedIds,
    })

    const { displaySlide: resizeDisplaySlide, handleResizeMouseDown } = useResize({
        activeSlide,
        selectedIds,
    })

    let displaySlide = resizeDisplaySlide !== activeSlide ? resizeDisplaySlide : dragDisplaySlide

    if (displaySlide && previewBgColor !== null) {
        displaySlide = {
            ...displaySlide,
            background: { type: 'solid', color: previewBgColor },
        }
    }

    if (displaySlide && previewTextColor !== null) {
        const recoloredObjects = displaySlide.objects.map((obj) => {
            if (obj.id !== previewTextColor.objectId || obj.type !== 'text') {
                return obj
            }
            return {
                ...obj,
                font: {
                    ...obj.font,
                    color: previewTextColor.color,
                },
            }
        })
        displaySlide = { ...displaySlide, objects: recoloredObjects }
    }

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (e.defaultPrevented) {
            return
        }
        if (isTypingTarget(e.target)) {
            return
        }
        clearSelection()
    }

    if (!activeSlide || !displaySlide) {
        return (
            <main className={styles.workspace}>
                <div className={styles.emptyState}>Нет слайдов</div>
            </main>
        )
    }

    return (
        <main
            className={`${styles.workspace}${isResizing ? ` ${styles.resizing}` : ''}`}
            onMouseDown={handleCanvasMouseDown}
        >
            <div className={styles.slideWrapper}>
                <SlidePreview
                    slide={displaySlide}
                    selectedIds={selectedIds}
                    onObjectMouseDown={handleObjectMouseDown}
                    onResizeMouseDown={selectedIds.length === 1 ? handleResizeMouseDown : undefined}
                />
            </div>
        </main>
    )
}

export { Workspace }