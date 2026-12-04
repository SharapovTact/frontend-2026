import { ChangeEvent, useEffect, useRef, useState } from "react"
import { useAppDispatch } from "../../store/hooks"
import { clearSlideBackground, setSlideBackgroundColor, setSlideBackgroundGradient } from "../../store/slices/presentationSlice"
import { Slide } from "../../types/slide"

type UseBackgroundArgs = {
    slide: Slide | undefined
    onColorPreview: (color: string | null) => void
}

function getSlideColor(slide: Slide): string {
    return slide.background.type === 'solid' ? slide.background.color : '#ffffff'
}

function useBackground({ slide, onColorPreview }: UseBackgroundArgs) {
    const dispatch = useAppDispatch()
    const [backgroundColor, setBackgroundColor] = useState('#ffffff')
    const colorInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!slide) return
        setBackgroundColor(getSlideColor(slide))
        return () => onColorPreview(null)
    }, [slide?.id])

    useEffect(() => {
        const input = colorInputRef.current
        if (!input || !slide) return

        const handleColorCommit = () => {
            const color = input.value
            if (slide.background.type !== 'solid' || color !== slide.background.color) {
                dispatch(setSlideBackgroundColor(color))
            }
            onColorPreview(null)
        }

        input.addEventListener('change', handleColorCommit)
        return () => input.removeEventListener('change', handleColorCommit)
    }, [slide])

    const handleColorChange = (e: ChangeEvent<HTMLInputElement>) => {
        const color = e.target.value
        setBackgroundColor(color)
        if (!slide) return
        onColorPreview(color)
    }

    const handleGradientApply = (gradientType: 'linear' | 'radial', firstColor: string, secondColor: string, angle: number) => {
        onColorPreview(null)
        const normalizedAngle = Math.min(360, Math.max(0, angle))
        dispatch(setSlideBackgroundGradient({
            colors: [firstColor, secondColor],
            angle: normalizedAngle,
            gradientType,
        }))
    }

    const handleClearBackground = () => {
        onColorPreview(null)
        dispatch(clearSlideBackground())
    }

    return {
        backgroundColor,
        colorInputRef,
        handleColorChange,
        handleGradientApply,
        handleClearBackground,
    }
}

export { useBackground }