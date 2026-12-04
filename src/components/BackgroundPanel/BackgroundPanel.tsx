import { useState } from 'react'
import { useAppSelector } from '../../store/hooks'
import { Presentation } from '../../types/presentation'
import { useBackground } from '../Hooks/useBackground'
import { usePicture } from '../Hooks/usePicture'
import styles from './BackgroundPanel.module.css'
import { getActiveSlide } from '../../store/slices/selectors'

type BackgroundPanelProps = {
    presentation: Presentation
    selectedIds: string[]
    onColorPreview: (color: string | null) => void
}

function BackgroundPanel({ presentation, selectedIds, onColorPreview }: BackgroundPanelProps) {
    const [gradientType, setGradientType] = useState<'linear' | 'radial'>('linear')
    const [firstColor, setFirstColor] = useState('#ffffff')
    const [secondColor, setSecondColor] = useState('#000000')
    const [angle, setAngle] = useState(180)

    const activeSlide = useAppSelector(getActiveSlide) ?? undefined
    const { fileInputRef, handleBackgroundClick, handleFileChange } = usePicture()
    const {
        backgroundColor,
        colorInputRef,
        handleColorChange,
        handleGradientApply,
        handleClearBackground,
    } = useBackground({
        slide: selectedIds.length === 0 ? activeSlide : undefined,
        onColorPreview,
    })

    if (!activeSlide || selectedIds.length > 0) {
        return null
    }

    return (
        <aside className={styles.panel}>
            <button type="button" className={styles.toggle}>
                Фон слайда
            </button>

            <div className={styles.content}>
                <div className={styles.field}>
                    <label className={styles.label}>Цвет:</label>
                    <input
                        key={activeSlide.id}
                        ref={colorInputRef}
                        className={styles.colorInput}
                        type="color"
                        value={backgroundColor}
                        onChange={handleColorChange}
                    />
                </div>

                <div className={styles.field}>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={handleBackgroundClick}
                    >
                        Добавить фоновое изображение
                    </button>
                    <input
                        type="file"
                        accept="image/*"
                        hidden
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                </div>

                <div className={styles.gradient}>
                    <span className={styles.label}>Градиент:</span>
                    <select
                        className={styles.select}
                        defaultValue="linear"
                        onChange={(e) => {
                            setGradientType(e.target.value as 'linear' | 'radial')
                        }}
                    >
                        <option value="linear">Линейный</option>
                        <option value="radial">Радиальный</option>
                    </select>
                    <input
                        className={styles.colorInput}
                        type="color"
                        defaultValue="#ffffff"
                        onChange={(e) => {
                            setFirstColor(e.target.value)
                        }}
                    />
                    <input
                        className={styles.colorInput}
                        type="color"
                        defaultValue="#000000"
                        onChange={(e) => {
                            setSecondColor(e.target.value)
                        }}
                    />
                    <label className={styles.label}>Угол:</label>
                    <input
                        className={styles.angleInput}
                        type="number"
                        min={0}
                        max={360}
                        defaultValue={180}
                        onChange={(e) => {
                            setAngle(Number(e.target.value))
                        }}
                    />
                    <span className={styles.label}>°</span>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={() => {
                            handleGradientApply(gradientType, firstColor, secondColor, angle)
                        }}
                    >
                        Применить
                    </button>
                </div>

                <div className={styles.field}>
                    <button
                        type="button"
                        className={`${styles.button} ${styles.dangerButton}`}
                        onClick={handleClearBackground}
                    >
                        Убрать фон
                    </button>
                </div>
            </div>
        </aside>
    )
}

export { BackgroundPanel }