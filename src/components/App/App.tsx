import { useState } from "react";
import styles from "./App.module.css";

import { getPreviewMode, getSelectedSlideObjectsIds, setPreviewMode } from "../../editor"
import { Presentation } from "../../types/presentation"
import { PreviewOverlay } from "../PreviewOverlay/PreviewOverlay"
import { SlideList } from "../SlideList/SlideList"
import { Toolbar } from "../Toolbar/Toolbar"
import { Workspace } from "../Workspace/Workspace"
import { TextStylePanel } from "../TextStylePanel/TextStylePanel";
import { BackgroundPanel } from "../BackgroundPanel/BackgroundPanel";
import { useHistoryUI } from "../Hooks/useHistoryUI";

type AppProps = {
    presentation: Presentation
}

type TextColorPreview = {
    objectId: string
    color: string
} | null

function App({ presentation }: AppProps) {
    const { canUndo, canRedo, onUndo, onRedo } = useHistoryUI()
    const [previewBgColor, setPreviewBgColor] = useState<string | null>(null)
    const [previewTextColor, setPreviewTextColor] = useState<TextColorPreview>(null)

    if (getPreviewMode()) {
        return (
            <PreviewOverlay
                presentation={presentation}
                onClose={() => setPreviewMode(false)}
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
                    presentation={presentation}
                    previewBgColor={previewBgColor}
                    previewTextColor={previewTextColor}
                />
            </div>
            <TextStylePanel
                presentation={presentation}
                selectedIds={getSelectedSlideObjectsIds()}
                onColorPreview={setPreviewTextColor}
            />
            <BackgroundPanel
                presentation={presentation}
                selectedIds={getSelectedSlideObjectsIds()}
                onColorPreview={setPreviewBgColor}
            />
        </div>
    );
}

export {
    App,
    TextColorPreview,
}