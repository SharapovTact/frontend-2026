import { useAppSelector } from '../../store/hooks'
import { Presentation } from '../../types/presentation'
import { MAX_FONT_SIZE, MIN_FONT_SIZE, useChangeText } from '../Hooks/useChangeText'
import styles from './TextStylePanel.module.css'
import type { TextColorPreview } from '../App/App'
import { getActiveSlide } from '../../store/slices/selectors'

type TextStylePanelProps = {
    presentation: Presentation
    selectedIds: string[]
    onColorPreview: (preview: TextColorPreview) => void
}

function TextStylePanel({ presentation, selectedIds, onColorPreview }: TextStylePanelProps) {
    const activeSlide = useAppSelector(getActiveSlide) ?? undefined
    const selectedObject =
        activeSlide && selectedIds.length === 1 ? activeSlide.objects.find((obj) => {
            return obj.id === selectedIds[0]
        }) : undefined
    const textObject = selectedObject && selectedObject.type === 'text' ? selectedObject : undefined

    const {
        fontFamily,
        fontSize,
        fontColor,
        colorInputRef,
        handleFamilyChange,
        handleSizeChange,
        handleColorChange,
        changeSize,
    } = useChangeText({ textObject, onColorPreview });

    if (!textObject) {
        return null;
    }

    return (
        <aside className={styles.panel}>
            <div className={styles.field}>
                <label className={styles.label}>Шрифт:</label>
                <select
                    className={styles.select}
                    value={fontFamily}
                    onChange={handleFamilyChange}
                >
                    <option value="Arial">Arial</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Times New Roman">Times New Roman</option>
                </select>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Размер:</label>
                <div className={styles.sizeGroup}>
                    <button
                        type="button"
                        className={styles.sizeButton}
                        onClick={() => changeSize(-1)}
                        disabled={textObject.font.size <= MIN_FONT_SIZE}
                    >
                        −
                    </button>
                    <input
                        className={styles.sizeInput}
                        type="number"
                        min={MIN_FONT_SIZE}
                        max={MAX_FONT_SIZE}
                        value={fontSize}
                        onChange={handleSizeChange}
                    />
                    <button
                        type="button"
                        className={styles.sizeButton}
                        onClick={() => changeSize(1)}
                        disabled={textObject.font.size >= MAX_FONT_SIZE}
                    >
                        +
                    </button>
                </div>
            </div>

            <div className={styles.field}>
                <label className={styles.label}>Цвет:</label>
                <input
                    key={textObject.id}
                    ref={colorInputRef}
                    className={styles.colorInput}
                    type="color"
                    value={fontColor}
                    onChange={handleColorChange}
                />
            </div>
        </aside>
    );
}

export { TextStylePanel };