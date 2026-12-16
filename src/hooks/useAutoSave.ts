import { useCallback, useEffect, useRef, useState } from 'react'
import type { Presentation } from '../types/presentation'
import { savePresentation } from '../services/presentation'

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

type UseAutoSaveOptions = {
    presentation: Presentation
    onSaved?: (presentation: Presentation) => void
    delay?: number
}

function useAutoSave({
    presentation,
    onSaved,
    delay = 2000,
}: UseAutoSaveOptions) {
    const [status, setStatus] = useState<SaveStatus>(
        presentation.id ? 'idle' : 'dirty'
    )
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isSavingRef = useRef(false)
    const latestPresentationRef = useRef(presentation)
    const lastSavedSnapshotRef = useRef<string | null>(
        presentation.id ? JSON.stringify(presentation) : null
    )
    const onSavedRef = useRef(onSaved)

    latestPresentationRef.current = presentation
    onSavedRef.current = onSaved

    const clearSaveTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }, [])

    const scheduleSave = useCallback((snapshot: Presentation, wait = delay) => {
        clearSaveTimer()

        timerRef.current = setTimeout(async () => {
            timerRef.current = null

            if (isSavingRef.current) {
                scheduleSave(latestPresentationRef.current)
                return
            }

            isSavingRef.current = true
            setStatus('saving')

            try {
                const savedPresentation = await savePresentation(snapshot)
                lastSavedSnapshotRef.current = JSON.stringify(savedPresentation)
                onSavedRef.current?.(savedPresentation)

                const latestSnapshot = JSON.stringify({
                    ...latestPresentationRef.current,
                    id: savedPresentation.id,
                })
                setStatus(
                    latestSnapshot === lastSavedSnapshotRef.current
                        ? 'saved'
                        : 'dirty'
                )
            } catch {
                setStatus('error')
            } finally {
                isSavingRef.current = false
            }
        }, wait)
    }, [clearSaveTimer, delay])

    useEffect(() => {
        const snapshot = JSON.stringify(presentation)

        if (snapshot === lastSavedSnapshotRef.current) {
            return
        }

        setStatus('dirty')
        scheduleSave(presentation)

        return clearSaveTimer
    }, [presentation, scheduleSave, clearSaveTimer])

    useEffect(() => {
        return clearSaveTimer
    }, [clearSaveTimer])

    const triggerSave = useCallback(() => {
        scheduleSave(latestPresentationRef.current, 0)
    }, [scheduleSave])

    return { status, triggerSave }
}

export type { SaveStatus }
export default useAutoSave
