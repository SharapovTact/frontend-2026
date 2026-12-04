import { useCallback, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { redo, undo } from '../../store/slices/historySlice'
import { syncPresentationFromHistory } from '../../store/slices/presentationSlice'
import { getCanRedo, getCanUndo, getPresentation } from '../../store/slices/selectors'

type HistoryUI = {
    canUndo: boolean
    canRedo: boolean
    onUndo: () => void
    onRedo: () => void
}

function isTypingTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
        return false
    }
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

function useHistoryUI(): HistoryUI {
    const dispatch = useAppDispatch()
    const canUndo = useAppSelector(getCanUndo)
    const canRedo = useAppSelector(getCanRedo)
    const past = useAppSelector((state) => {
        return state.history.past
    })
    const future = useAppSelector((state) => {
        return state.history.future
    })
    const presentation = useAppSelector(getPresentation)

    const onUndo = useCallback(() => {
        if (!presentation || past.length === 0) {
            return
        }
        const previous = past[past.length - 1]
        dispatch(undo(presentation))
        dispatch(syncPresentationFromHistory(previous))
    }, [dispatch, past, presentation])

    const onRedo = useCallback(() => {
        if (!presentation || future.length === 0) {
            return
        }
        const next = future[0]
        dispatch(redo(presentation))
        dispatch(syncPresentationFromHistory(next))
    }, [dispatch, future, presentation])

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (isTypingTarget(e.target)) {
                return
            }
            if (e.ctrlKey && e.code === 'KeyZ') {
                e.preventDefault()
                onUndo()
            }
            if (e.ctrlKey && e.code === 'KeyY') {
                e.preventDefault()
                onRedo()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => {
            window.removeEventListener('keydown', handleKeyDown)
        }
    }, [onUndo, onRedo])

    return { canUndo, canRedo, onUndo, onRedo }
}

export { useHistoryUI }