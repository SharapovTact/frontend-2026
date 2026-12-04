import { useEffect } from "react"
import { useAppDispatch } from "../../store/hooks"
import { removeObjects } from "../../store/slices/presentationSlice"

type UseDeleteArgs = {
    selectedIds: string[]
    clearSelection: () => void
}

function isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function useDelete({ selectedIds, clearSelection }: UseDeleteArgs) {
    const dispatch = useAppDispatch()

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isTypingTarget(e.target)) {
                return
            }
            if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
                dispatch(removeObjects(selectedIds))
                clearSelection()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [selectedIds, clearSelection])
}

export {useDelete, isTypingTarget}