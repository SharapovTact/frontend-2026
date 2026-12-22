import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Presentation } from '../../types/presentation'
import type { Slide } from '../../types/slide'
import type { Font, Position, Size } from '../../types/objects'
import { generateId } from '../../functions/common'
import { updatePresentationName as updatePresentationNameFn } from '../../functions/presentation'
import {
    addSlide as addSlideFn,
    removeSlides as removeSlidesFn,
    moveSlide as moveSlideFn,
    duplicateSlide as duplicateSlideFn,
} from '../../functions/slide'
import {
    addTextObject as addTextObjectFn,
    addImageObject as addImageObjectFn,
    removeObject as removeObjectFn,
    moveObject as moveObjectFn,
    resizeObject as resizeObjectFn,
    updateTextObjectStyle as updateTextObjectStyleFn,
    updateTextContent as updateTextContentFn,
} from '../../functions/object'
import {
    setSlideBackgroundColor as setSlideBackgroundColorFn,
    setSlideBackgroundImage as setSlideBackgroundImageFn,
    setSlideBackgroundGradient as setSlideBackgroundGradientFn,
    clearSlideBackground as clearSlideBackgroundFn,
} from '../../functions/background'

export interface PresentationState {
    isPreviewMode: boolean
    isWrapping: boolean
    activeSlideId: string | null
    selectedObjectIds: string[]
    presentation: Presentation | null
}

const initialState: PresentationState = {
    isPreviewMode: false,
    isWrapping: false,
    activeSlideId: null,
    selectedObjectIds: [],
    presentation: null,
}

function updateSlide(state: PresentationState, updater: (slide: Slide) => Slide, slideId = state.activeSlideId): void {
    if (!state.presentation || !slideId) {
        return
    }

    const slideIndex = state.presentation.slides.findIndex((s) => {
        return s.id === slideId
    })
    if (slideIndex === -1) {
        return
    }

    const updatedSlide = updater(state.presentation.slides[slideIndex])
    const updatedSlides = [...state.presentation.slides]
    updatedSlides[slideIndex] = updatedSlide

    state.presentation = {
        ...state.presentation,
        slides: updatedSlides,
    }
}

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        setPresentation: (state, action: PayloadAction<Presentation>) => {
            state.presentation = action.payload
            state.activeSlideId = action.payload.slides[0]?.id ?? null
            state.selectedObjectIds = []
        },

        setPresentationId: (state, action: PayloadAction<string>) => {
            if (state.presentation) {
                state.presentation.id = action.payload
            }
        },

        syncPresentationFromHistory: (state, action: PayloadAction<Presentation>) => {
            const presentation = action.payload
            state.presentation = {
                ...presentation,
                id: state.presentation?.id ?? presentation.id,
            }

            const activeSlide =
                presentation.slides.find((s) => {
                    return s.id === state.activeSlideId
                }) ?? presentation.slides[0]

            if (!activeSlide) {
                state.activeSlideId = null
                state.selectedObjectIds = []
                return
            }

            state.activeSlideId = activeSlide.id
            state.selectedObjectIds = state.selectedObjectIds.filter((id) => {
                return activeSlide.objects.some((obj) => {
                    return obj.id === id
                })
            })
        },

        setPreviewMode: (state, action: PayloadAction<boolean>) => {
            state.isPreviewMode = action.payload
        },

        setActiveSlide: (state, action: PayloadAction<string>) => {
            state.activeSlideId = action.payload
            state.selectedObjectIds = []
        },

        setWrapping: (state, action: PayloadAction<boolean>) => {
            state.isWrapping = action.payload
        },

        setSelectedObjects: (state, action: PayloadAction<string[]>) => {
            state.selectedObjectIds = action.payload
        },

        toggleSelectObject: (state, action: PayloadAction<string>) => {
            const index = state.selectedObjectIds.indexOf(action.payload)
            if (index === -1) {
                state.selectedObjectIds.push(action.payload)
            } else {
                state.selectedObjectIds.splice(index, 1)
            }
        },

        clearSelection: (state) => {
            state.selectedObjectIds = []
        },

        addSlide: (state) => {
            if (!state.presentation) {
                return
            }
            const newSlideId = generateId()
            state.presentation = addSlideFn(state.presentation, newSlideId)
            if (!state.activeSlideId) {
                state.activeSlideId = newSlideId
            }
        },

        removeSlides: (state, action: PayloadAction<string[]>) => {
            if (!state.presentation) {
                return
            }
            state.presentation = removeSlidesFn(state.presentation, action.payload)

            const isCurrentSlidePresent = state.presentation.slides.some((s) => {
                return s.id === state.activeSlideId
            })
            if (state.activeSlideId && !isCurrentSlidePresent) {
                state.activeSlideId = state.presentation.slides[0]?.id ?? null
                state.selectedObjectIds = []
            }
        },

        moveSlide: (
            state,
            action: PayloadAction<{ slideId: string; newIndex: number }>
        ) => {
            if (!state.presentation) {
                return
            }
            state.presentation = moveSlideFn(
                state.presentation,
                action.payload.slideId,
                action.payload.newIndex
            )
        },

        duplicateSlide: (state, action: PayloadAction<string>) => {
            if (!state.presentation) {
                return
            }
            state.presentation = duplicateSlideFn(
                state.presentation,
                action.payload,
                generateId()
            )
        },

        updatePresentationName: (state, action: PayloadAction<string>) => {
            if (!state.presentation) {
                return
            }
            state.presentation = updatePresentationNameFn(
                state.presentation,
                action.payload
            )
        },

        addTextObject: (state) => {
            updateSlide(state, (slide) => {
                return addTextObjectFn(slide, generateId(), {
                    content: 'Новый текст',
                    position: { x: 100, y: 100 },
                    size: { width: 200, height: 50 },
                    font: {
                        size: 24,
                        family: 'Arial',
                        color: '#000000',
                    },
                })
            })
        },

        addImageObject: (
            state,
            action: PayloadAction<{ src: string; position?: Position; size?: Size; slideId?: string }>
        ) => {
            const {
                src,
                position = { x: 200, y: 150 },
                size = { width: 300, height: 200 },
                slideId,
            } = action.payload

            updateSlide(state, (slide) => {
                return addImageObjectFn(slide, generateId(), { src, position, size })
            }, slideId)
        },

        removeObjects: (state, action: PayloadAction<string[]>) => {
            const idsToRemove = action.payload
            if (idsToRemove.length === 0) {
                return
            }

            updateSlide(state, (slide) => {
                let updatedSlide = slide
                idsToRemove.forEach((id) => {
                    updatedSlide = removeObjectFn(updatedSlide, id)
                })
                return updatedSlide
            })

            state.selectedObjectIds = state.selectedObjectIds.filter((id) => {
                return !idsToRemove.includes(id)
            })
        },

        moveObjects: (
            state,
            action: PayloadAction<Array<{ id: string; position: Position }>>
        ) => {
            updateSlide(state, (slide) => {
                let updatedSlide = slide
                action.payload.forEach(({ id, position }) => {
                    updatedSlide = moveObjectFn(updatedSlide, id, position)
                })
                return updatedSlide
            })
        },

        resizeObject: (
            state,
            action: PayloadAction<{ objectId: string; size: Size }>
        ) => {
            updateSlide(state, (slide) => {
                return resizeObjectFn(slide, action.payload.objectId, action.payload.size)
            })
        },

        updateTextObjectStyle: (
            state,
            action: PayloadAction<{ objectId: string; font: Font }>
        ) => {
            updateSlide(state, (slide) => {
                return updateTextObjectStyleFn(
                    slide,
                    action.payload.objectId,
                    action.payload.font
                )
            })
        },

        updateTextContent: (
            state,
            action: PayloadAction<{ objectId: string; content: string }>
        ) => {
            updateSlide(state, (slide) => {
                return updateTextContentFn(
                    slide,
                    action.payload.objectId,
                    action.payload.content
                )
            })
        },

        setSlideBackgroundColor: (state, action: PayloadAction<string>) => {
            updateSlide(state, (slide) => {
                return setSlideBackgroundColorFn(slide, action.payload)
            })
        },

        setSlideBackgroundImage: (
            state,
            action: PayloadAction<{ src: string; slideId: string }>
        ) => {
            const { src, slideId } = action.payload

            updateSlide(state, (slide) => {
                return setSlideBackgroundImageFn(slide, src)
            }, slideId)
        },

        setSlideBackgroundGradient: (
            state,
            action: PayloadAction<{
                colors: string[]
                angle?: number
                gradientType?: 'linear' | 'radial'
            }>
        ) => {
            updateSlide(state, (slide) => {
                return setSlideBackgroundGradientFn(
                    slide,
                    action.payload.colors,
                    action.payload.angle,
                    action.payload.gradientType
                )
            })
        },

        clearSlideBackground: (state) => {
            updateSlide(state, (slide) => {
                return clearSlideBackgroundFn(slide)
            })
        },
    },
})

export const {
    setPresentation,
    setPresentationId,
    syncPresentationFromHistory,
    setPreviewMode,
    setActiveSlide,
    setWrapping,
    setSelectedObjects,
    toggleSelectObject,
    clearSelection,
    addSlide,
    removeSlides,
    moveSlide,
    duplicateSlide,
    updatePresentationName,
    addTextObject,
    addImageObject,
    removeObjects,
    moveObjects,
    resizeObject,
    updateTextObjectStyle,
    updateTextContent,
    setSlideBackgroundColor,
    setSlideBackgroundImage,
    setSlideBackgroundGradient,
    clearSlideBackground,
} = presentationSlice.actions

export default presentationSlice.reducer
