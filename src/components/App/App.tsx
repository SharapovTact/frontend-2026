import { useEffect, useState } from 'react'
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
import { usePicture } from '../Hooks/usePicture'
import { Toast } from '../Toast/Toast'
import { saveActiveSlide } from '../../services/activeSlide'

type TextColorPreview = {
    objectId: string
    color: string
} | null

function App({ restoredDraft }: { restoredDraft: boolean }) {
    const dispatch = useAppDispatch()
    const presentation = useAppSelector(getPresentation)
    const activeSlideId = useAppSelector((state) => state.presentation.activeSlideId)
    const presentationId = presentation?.id
    const isPreviewMode = useAppSelector(getIsPreviewMode)
    const selectedIds = useAppSelector(getSelectedObjectIds)

    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()
    const {
        fileInputRef,
        handleAddPictureClick,
        handleBackgroundClick,
        handleFileChange,
        isUploading,
        uploadError,
        clearUploadError,
    } = usePicture()
    const [previewBgColor, setPreviewBgColor] = useState<string | null>(null)
    const [previewTextColor, setPreviewTextColor] = useState<TextColorPreview>(null)

    useEffect(() => {
        if (presentationId && activeSlideId) {
            saveActiveSlide(presentationId, activeSlideId)
        }
    }, [presentationId, activeSlideId])

    if (!presentation) {
        return <div>Загрузка...</div>
    }

    return (
        <div className={styles.appContainer}>
            <div hidden={isPreviewMode}>
                <Toolbar
                    presentation={presentation}
                    restoredDraft={restoredDraft}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    onUndo={onUndo}
                    onRedo={onRedo}
                    onAddPicture={handleAddPictureClick}
                    isUploadingPicture={isUploading}
                />
            </div>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleFileChange}
            />
            {uploadError && (
                <Toast message={uploadError} type="error" onClose={clearUploadError} />
            )}
            {isPreviewMode ? (
                <PreviewOverlay
                    presentation={presentation}
                    onClose={() => {
                        dispatch(setPreviewMode(false))
                    }}
                />
            ) : (
                <>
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
                        onAddBackground={handleBackgroundClick}
                        isUploadingPicture={isUploading}
                    />
                </>
            )}
        </div>
    )
}

export {
    App,
    type TextColorPreview,
}
