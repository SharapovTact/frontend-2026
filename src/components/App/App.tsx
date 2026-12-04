import { useState } from 'react'
import styles from './App.module.css'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setPreviewMode } from '../../store/slices/presentationSlice'
import { getIsPreviewMode, getPresentation, getSelectedObjectIds } from '../../store/slices/selectors'
import { PreviewOverlay } from '../PreviewOverlay/PreviewOverlay'
import { SlideList } from '../SlideList/SlideList'
import { Toolbar } from '../Toolbar/Toolbar'
import { Workspace } from '../Workspace/Workspace'
import { TextStylePanel } from '../TextStylePanel/TextStylePanel'
import { BackgroundPanel } from '../BackgroundPanel/BackgroundPanel'
import { useHistoryUI } from '../Hooks/useHistoryUI'

type TextColorPreview = {
    objectId: string
    color: string
} | null

function App() {
    const dispatch = useAppDispatch()
    const presentation = useAppSelector(getPresentation)
    const isPreviewMode = useAppSelector(getIsPreviewMode)
    const selectedIds = useAppSelector(getSelectedObjectIds)

    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()
    const [previewBgColor, setPreviewBgColor] = useState<string | null>(null)
    const [previewTextColor, setPreviewTextColor] = useState<TextColorPreview>(null)

    if (!presentation) {
        return <div>Загрузка...</div>
    }

    if (isPreviewMode) {
        return (
            <PreviewOverlay
                presentation={presentation}
                onClose={() => {
                    dispatch(setPreviewMode(false))
                }}
            />
        )
    }

    return (
        <div className={styles.appContainer}>
            <Toolbar
                presentation={presentation}
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={onUndo}
                onRedo={onRedo}
            />
            <div className={styles.mainArea}>
                <SlideList presentation={presentation} />
                <Workspace
                    previewBgColor={previewBgColor}
                    previewTextColor={previewTextColor}
                />
            </div>
            <TextStylePanel
                presentation={presentation}
                selectedIds={selectedIds}
                onColorPreview={setPreviewTextColor}
            />
            <BackgroundPanel
                presentation={presentation}
                selectedIds={selectedIds}
                onColorPreview={setPreviewBgColor}
            />
        </div>
    )
}

export {
    App,
    type TextColorPreview,
}