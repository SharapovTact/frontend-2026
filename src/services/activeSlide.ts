import type { Presentation } from '../types/presentation'

function getActiveSlideKey(presentationId: string) {
    return `presentation-active-slide:${presentationId}`
}

function getSavedActiveSlide(presentation: Presentation) {
    if (presentation.id) {
        try {
            const slideId = localStorage.getItem(getActiveSlideKey(presentation.id))
            return presentation.slides.find((slide) => slide.id === slideId) ?? presentation.slides[0]
        } catch {
            return presentation.slides[0]
        }
    }

    return presentation.slides[0]
}

function saveActiveSlide(presentationId: string, slideId: string) {
    try {
        localStorage.setItem(getActiveSlideKey(presentationId), slideId)
    } catch {
        return
    }
}

function clearSavedActiveSlide(presentationId: string) {
    try {
        localStorage.removeItem(getActiveSlideKey(presentationId))
    } catch {
        return
    }
}

export { getSavedActiveSlide, saveActiveSlide, clearSavedActiveSlide }
