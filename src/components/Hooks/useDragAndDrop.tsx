import { useEffect, useState } from 'react'
import { useAppDispatch } from '../../store/hooks'
import { moveObjects } from '../../store/slices/presentationSlice'
import { Slide } from '../../types/slide'
import { isTypingTarget } from './useDelete'

type DragInfo = {
    startX: number
    startY: number
    startPositions: { id: string; x: number; y: number }[]
}

type UseDragAndDropArgs = {
    activeSlide: Slide | undefined
    selectedIds: string[]
    setSelectedIds: (ids: string[]) => void
}

function useDragAndDrop({ activeSlide, selectedIds, setSelectedIds }: UseDragAndDropArgs) {
    const dispatch = useAppDispatch()
    const [dragInfo, setDragInfo] = useState<DragInfo | null>(null)
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

    useEffect(() => {
        if (!dragInfo) return

        const handleMouseMove = (e: MouseEvent) => {
            setDragOffset({
                x: e.clientX - dragInfo.startX,
                y: e.clientY - dragInfo.startY
            })
        }

        const handleMouseUp = (e: MouseEvent) => {
            const finalOffsetX = e.clientX - dragInfo.startX;
            const finalOffsetY = e.clientY - dragInfo.startY;

            if (finalOffsetX !== 0 || finalOffsetY !== 0) {
                const movedPositions = dragInfo.startPositions.map((pos) => {
                    return {
                        id: pos.id,
                        position: {
                            x: pos.x + finalOffsetX,
                            y: pos.y + finalOffsetY
                        }
                    }
                })
                dispatch(moveObjects(movedPositions))
            }

            setDragInfo(null)
            setDragOffset({ x: 0, y: 0 })
        }

        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)

        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseup', handleMouseUp)
        }
    }, [dragInfo])

    const handleObjectMouseDown = (e: React.MouseEvent, objectId: string) => {
        if (!activeSlide) return
        if (e.defaultPrevented) return
        if (isTypingTarget(e.target)) return
        e.preventDefault()

        let currentSelected = selectedIds

        if (!selectedIds.includes(objectId)) {
            currentSelected = e.shiftKey ? [...selectedIds, objectId] : [objectId]
            setSelectedIds(currentSelected)
        } else if (e.shiftKey) {
            currentSelected = selectedIds.filter(id => id !== objectId)
            setSelectedIds(currentSelected)
            return
        }

        const startPositions = activeSlide.objects
            .filter(obj => currentSelected.includes(obj.id))
            .map(obj => ({ id: obj.id, x: obj.position.x, y: obj.position.y }))

        setDragInfo({
            startX: e.clientX,
            startY: e.clientY,
            startPositions
        })
    }

    let displaySlide = activeSlide
    if (activeSlide && dragInfo && (dragOffset.x !== 0 || dragOffset.y !== 0)) {
        const movedObjects = activeSlide.objects.map(obj => {
            if (!selectedIds.includes(obj.id)) return obj

            const startPos = dragInfo.startPositions.find(p => p.id === obj.id)
            if (!startPos) { return obj }
            return {
                ...obj,
                position: {
                    x: startPos.x + dragOffset.x,
                    y: startPos.y + dragOffset.y
                }
            }
        })

        displaySlide = { ...activeSlide, objects: movedObjects }
    }

    return {
        displaySlide,
        handleObjectMouseDown,
    }
}

export { useDragAndDrop }