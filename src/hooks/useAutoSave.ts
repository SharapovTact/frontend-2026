import { useCallback, useEffect, useRef, useState } from 'react'
import type { Presentation } from '../types/presentation'
import { getAuth } from '../services/auth'
import { confirmDraft, writeDraft } from '../services/presentationDraft'
import { useAppDispatch } from '../store/hooks'
import { setLastSavedPresentation } from '../store/slices/historySlice'
import { createPresentationAsync, savePresentationAsync } from '../store/slices/serverSlice'

type SaveStatus = 'idle' | 'dirty' | 'saving' | 'saved' | 'error'

type UseAutoSaveOptions = {
    presentation: Presentation
    restoredDraft: boolean
    onSaved?: (presentation: Presentation) => void
    delay?: number
}

function useAutoSave({
    presentation,
    restoredDraft,
    onSaved,
    delay = 2000,
}: UseAutoSaveOptions) {
    const dispatch = useAppDispatch()
    const userId = getAuth()?.id
    const initiallySaved = Boolean(presentation.id) && !restoredDraft
    const [status, setStatus] = useState<SaveStatus>(
        initiallySaved ? 'idle' : 'dirty'
    )
    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isSavingRef = useRef(false)
    const isMountedRef = useRef(false)
    const latestPresentationRef = useRef(presentation)
    const lastSavedSnapshotRef = useRef<string | null>(
        initiallySaved ? JSON.stringify(presentation) : null
    )
    const lastDraftRef = useRef<{ id: string; snapshot: string } | null>(null)
    const onSavedRef = useRef(onSaved)

    latestPresentationRef.current = presentation
    onSavedRef.current = onSaved

    const clearSaveTimer = useCallback(() => {
        if (timerRef.current !== null) {
            clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }, [])

    const scheduleSave = useCallback((wait = delay) => {
        clearSaveTimer()

        timerRef.current = setTimeout(async () => {
            timerRef.current = null

            if (isSavingRef.current) {
                scheduleSave()
                return
            }

            const snapshot = latestPresentationRef.current
            isSavingRef.current = true
            setStatus('saving')

            try {
                const save = snapshot.id ? savePresentationAsync : createPresentationAsync
                const savedPresentation = await dispatch(save(snapshot)).unwrap()

                if (userId) {
                    const draft = lastDraftRef.current
                    confirmDraft(
                        userId,
                        snapshot.id,
                        JSON.stringify(snapshot),
                        savedPresentation.id,
                        draft?.id === snapshot.id ? draft.snapshot : undefined
                    )
                }

                if (!isMountedRef.current) {
                    return
                }

                const confirmedPresentation = {
                    ...snapshot,
                    id: savedPresentation.id,
                }
                lastSavedSnapshotRef.current = JSON.stringify(confirmedPresentation)
                dispatch(setLastSavedPresentation(confirmedPresentation))
                onSavedRef.current?.(savedPresentation)

                const latestSnapshot = JSON.stringify({
                    ...latestPresentationRef.current,
                    id: savedPresentation.id,
                })
                if (latestSnapshot === lastSavedSnapshotRef.current) {
                    clearSaveTimer()
                    setStatus('saved')
                } else {
                    setStatus('dirty')

                    if (timerRef.current === null) {
                        scheduleSave()
                    }
                }
            } catch {
                if (isMountedRef.current) {
                    setStatus('error')
                }
            } finally {
                isSavingRef.current = false
            }
        }, wait)
    }, [clearSaveTimer, delay, dispatch, userId])

    useEffect(() => {
        const snapshot = JSON.stringify(presentation)
        const draft = lastDraftRef.current
        const isSaved = snapshot === lastSavedSnapshotRef.current

        if (isSaved && !isSavingRef.current) {
            if (userId && draft?.id === presentation.id) {
                confirmDraft(userId, draft.id, draft.snapshot)
                lastDraftRef.current = null
            }
            return
        }

        if (userId && writeDraft(userId, presentation.id, snapshot)) {
            lastDraftRef.current = { id: presentation.id, snapshot }
        }

        if (isSaved) {
            return
        }

        if (!isSavingRef.current) {
            setStatus('dirty')
        }
        scheduleSave()

        return clearSaveTimer
    }, [presentation, scheduleSave, clearSaveTimer, userId])

    useEffect(() => {
        isMountedRef.current = true

        return () => {
            isMountedRef.current = false
            clearSaveTimer()
        }
    }, [clearSaveTimer])

    const triggerSave = useCallback(() => {
        scheduleSave(0)
    }, [scheduleSave])

    return { status, triggerSave }
}

export type { SaveStatus }
export default useAutoSave
