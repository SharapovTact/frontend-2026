import { PresentationSchema } from '../schemas/presentation'

function getDraftKey(userId: string, presentationId: string) {
    return `presentation-draft:${userId}:${presentationId || 'new'}`
}

function readDraft(userId: string, presentationId: string) {
    try {
        const stored = localStorage.getItem(getDraftKey(userId, presentationId))
        if (!stored) {
            return null
        }

        const result = PresentationSchema.safeParse(JSON.parse(stored))
        return result.success && result.data.id === presentationId ? result.data : null
    } catch {
        return null
    }
}

function writeDraft(userId: string, presentationId: string, snapshot: string) {
    try {
        localStorage.setItem(getDraftKey(userId, presentationId), snapshot)
        return true
    } catch {
        return false
    }
}

function confirmDraft(
    userId: string,
    presentationId: string,
    snapshot: string,
    savedId = presentationId,
    latestDraft?: string
) {
    try {
        const key = getDraftKey(userId, presentationId)
        const stored = localStorage.getItem(key)

        if (stored === snapshot) {
            localStorage.removeItem(key)
        } else if (stored && stored === latestDraft && !presentationId && savedId) {
            const savedKey = getDraftKey(userId, savedId)
            if (localStorage.getItem(savedKey) === null) {
                localStorage.setItem(savedKey, JSON.stringify({
                    ...JSON.parse(stored),
                    id: savedId,
                }))
                localStorage.removeItem(key)
            }
        }
    } catch {
        return
    }
}

export { readDraft, writeDraft, confirmDraft }
