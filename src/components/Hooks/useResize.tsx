import { useRef, useState } from "react"
import { useAppDispatch } from "../../store/hooks"
import { resizeObject, setWrapping } from "../../store/slices/presentationSlice"
import { Slide } from "../../types/slide"

const MIN_SIZE = 30

type ResizeInfo = {
    objectId: string
    startX: number
    startY: number
    startWidth: number
    startHeight: number
}

type UseResizeArgs = {
    activeSlide: Slide | undefined
    selectedIds: string[]
}

function useResize({ activeSlide, selectedIds }: UseResizeArgs) {
    const dispatch = useAppDispatch()
    const resizeRef = useRef<ResizeInfo | null>(null)
    const [sizeDelta, setSizeDelta] = useState({ width: 0, height: 0 })

    const handleResizeMouseDown = (e: React.MouseEvent, objectId: string) => {
        if (e.defaultPrevented) {
            return
        }
        if (selectedIds.length > 1) {
            return
        }

        const obj = activeSlide?.objects.find((o) => o.id === objectId)

        if (!obj) {
            return
        }
        dispatch(setWrapping(true))
        e.preventDefault()

        resizeRef.current = {
            objectId,
            startX: e.clientX,
            startY: e.clientY,
            startWidth: obj.size.width,
            startHeight: obj.size.height,
        }

        const handleMouseMove = (e: MouseEvent) => {
            const info = resizeRef.current
            if (!info) {
                return
            }
            setSizeDelta({
                width: e.clientX - info.startX,
                height: e.clientY - info.startY,
            })
        }

        const handleMouseUp = (e: MouseEvent) => {
            const info = resizeRef.current
            dispatch(setWrapping(false))
            if (info) {

                const width = Math.max(MIN_SIZE, info.startWidth + e.clientX - info.startX)
                const height = Math.max(MIN_SIZE, info.startHeight + e.clientY - info.startY)

                dispatch(resizeObject({ objectId: info.objectId, size: { width, height } }))
            }

            resizeRef.current = null
            setSizeDelta({ width: 0, height: 0 })
            document.removeEventListener("mousemove", handleMouseMove)
            document.removeEventListener("mouseup", handleMouseUp)
        }

        document.addEventListener("mousemove", handleMouseMove)
        document.addEventListener("mouseup", handleMouseUp)
    }

    let displaySlide = activeSlide
    const info = resizeRef.current
    if (activeSlide && info) {
        displaySlide = {
            ...activeSlide,
            objects: activeSlide.objects.map((obj) => {
                if (obj.id !== info.objectId) return obj
                return {
                    ...obj,
                    size: {
                        width: Math.max(MIN_SIZE, info.startWidth + sizeDelta.width),
                        height: Math.max(MIN_SIZE, info.startHeight + sizeDelta.height),
                    },
                }
            }),
        }
    }

    return { displaySlide, handleResizeMouseDown }
}

export { useResize }