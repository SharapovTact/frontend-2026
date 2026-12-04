import type { RootState } from '../index'
import type { Slide } from '../../types/slide'
import type { SlideObject } from '../../types/objects'

const getPresentation = (state: RootState) => {
    return state.presentation.presentation
}

const getActiveSlide = (state: RootState): Slide | null => {
    const presentation = state.presentation.presentation
    const activeSlideId = state.presentation.activeSlideId
    if (!presentation || !activeSlideId) {
        return null
    }
    return presentation.slides.find((s) => {
        return s.id === activeSlideId
    }) || null
}

const getSelectedObjectIds = (state: RootState): string[] => {
    return state.presentation.selectedObjectIds
}

const getSelectedObjects = (state: RootState): SlideObject[] => {
    const slide = getActiveSlide(state)
    const selectedIds = state.presentation.selectedObjectIds
    if (!slide) {
        return []
    }
    return slide.objects.filter((obj) => {
        return selectedIds.includes(obj.id)
    })
}

const getPast = (state: RootState) => {
    return state.history.past
}

const getFuture = (state: RootState) => {
    return state.history.future
}

const getCanUndo = (state: RootState) => {
    return state.history.canUndo
}

const getCanRedo = (state: RootState) => {
    return state.history.canRedo
}

const getIsPreviewMode = (state: RootState) => {
    return state.presentation.isPreviewMode
}

const getIsWrapping = (state: RootState) => {
    return state.presentation.isWrapping
}

export {
    getPresentation,
    getActiveSlide,
    getSelectedObjectIds,
    getSelectedObjects,
    getPast,
    getFuture,
    getCanUndo,
    getCanRedo,
    getIsPreviewMode,
    getIsWrapping,
}