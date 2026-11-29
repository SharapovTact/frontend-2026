import { ChangeEvent, useEffect, useRef, useState } from "react"
import { dispatch } from "../../editor"
import { clearSlideBackground, setSlideBackgroundColor, setSlideBackgroundGradient } from "../../functions/background"
import { Slide } from "../../types/slide"

type UseBackgroundArgs = {
    slide: Slide | undefined
    onColorPreview: (color: string | null) => void
}

function updateActiveSlide(update: (slide: Slide) => Slide) {
    dispatch((prev) => {
        const slideIndex = prev.presentation.slides.findIndex(s => s.id === prev.activeSlideID)
        if (slideIndex === -1) return {}

        const updatedSlide = update(prev.presentation.slides[slideIndex])

        const updatedSlides = [...prev.presentation.slides]
        updatedSlides[slideIndex] = updatedSlide
        return { presentation: { ...prev.presentation, slides: updatedSlides } }
    })
}

function getSlideColor(slide: Slide): string {
    return slide.background.type === 'solid' ? slide.background.color : '#ffffff'
}

function useBackground({ slide, onColorPreview }: UseBackgroundArgs) {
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
                updateActiveSlide((s) => setSlideBackgroundColor(s, color))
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
        updateActiveSlide((s) =>
            setSlideBackgroundGradient(s, [firstColor, secondColor], normalizedAngle, gradientType)
        )
    }

    const handleClearBackground = () => {
        onColorPreview(null)
        updateActiveSlide(clearSlideBackground)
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