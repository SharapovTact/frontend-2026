import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { useAppDispatch } from '../../store/hooks'
import { updateTextContent, updateTextObjectStyle } from '../../store/slices/presentationSlice'
import { Font, TextObject } from '../../types/objects'
import type { TextColorPreview } from '../App/App'

const MIN_FONT_SIZE = 8
const MAX_FONT_SIZE = 200

type UseChangeTextArgs = {
    textObject: TextObject | undefined
    onColorPreview: (preview: TextColorPreview) => void
}

function isValidSize(size: number): boolean {
    return Number.isFinite(size) && size >= MIN_FONT_SIZE && size <= MAX_FONT_SIZE
}

function useChangeText({ textObject, onColorPreview }: UseChangeTextArgs) {
    const dispatch = useAppDispatch()
    const [fontFamily, setFontFamily] = useState('Arial')
    const [fontSize, setFontSize] = useState('16')
    const [fontColor, setFontColor] = useState('#000000')
    const colorInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (!textObject) return
        setFontFamily(textObject.font.family)
        setFontSize(String(textObject.font.size))
        setFontColor(textObject.font.color)
        return () => onColorPreview(null)
    }, [textObject?.id])

    const applyFont = (changes: Partial<Font>) => {
        if (!textObject) return
        const objectId = textObject.id
        const newFont = { ...textObject.font, ...changes }
        dispatch(updateTextObjectStyle({ objectId, font: newFont }))
    }

    useEffect(() => {
        const input = colorInputRef.current
        if (!input || !textObject) return

        const handleColorCommit = () => {
            if (input.value !== textObject.font.color) {
                applyFont({ color: input.value })
            }
            onColorPreview(null)
        }

        input.addEventListener('change', handleColorCommit)
        return () => input.removeEventListener('change', handleColorCommit)
    }, [textObject])

    const handleFamilyChange = (e: ChangeEvent<HTMLSelectElement>) => {
        const family = e.target.value
        setFontFamily(family)
        applyFont({ family })
    }

    const handleSizeChange = (e: ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setFontSize(value)
        const size = Number(value)
        if (value !== '' && isValidSize(size)) {
            applyFont({ size })
        }
    }

    const handleColorChange = (e: ChangeEvent<HTMLInputElement>) => {
        const color = e.target.value
        setFontColor(color)
        if (!textObject) return
        onColorPreview({ objectId: textObject.id, color })
    }

    const changeSize = (delta: number) => {
        if (!textObject) return
        const size = Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, textObject.font.size + delta))
        setFontSize(String(size))
        applyFont({ size })
    }

    const handleContentChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        if (!textObject) return
        const objectId = textObject.id
        const content = e.target.value
        dispatch(updateTextContent({ objectId, content }))
    }

    return {
        fontFamily,
        fontSize,
        fontColor,
        colorInputRef,
        handleFamilyChange,
        handleSizeChange,
        handleColorChange,
        handleContentChange,
        changeSize,
    }
}

export { useChangeText, MIN_FONT_SIZE, MAX_FONT_SIZE }