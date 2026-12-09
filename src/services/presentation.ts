import type { Presentation } from '../types/presentation'
import { pb } from './pocketbase'

type PresentationRecord = {
    id: string
    name: string
    data: string | Presentation
    thumbnail?: string
}

function getUserId(): string {
    const user = pb.authStore.record

    if (!pb.authStore.isValid || !user) {
        throw new Error('Пользователь не авторизован')
    }

    return user.id
}

function toPresentation(record: PresentationRecord): Presentation {
    const data = typeof record.data === 'string' ? JSON.parse(record.data) as Presentation : record.data

    return {
        ...data,
        id: record.id,
        name: record.name,
    }
}

async function getPresentations(): Promise<Presentation[]> {
    const records = await pb.collection('presentations').getFullList<PresentationRecord>({
        sort: '-updated',
        filter: pb.filter('user_id = {:userId}', { userId: getUserId() }),
    })

    return records.map(toPresentation)
}

async function getPresentation(id: string): Promise<Presentation> {
    const record = await pb.collection('presentations').getOne<PresentationRecord>(id)

    return toPresentation(record)
}

async function savePresentation(presentation: Presentation): Promise<Presentation> {
    const record = {
        user_id: getUserId(),
        name: presentation.name,
        data: JSON.stringify(presentation),
    }

    const saved = presentation.id
        ? await pb.collection('presentations').update<PresentationRecord>(
            presentation.id,
            record
        )
        : await pb.collection('presentations').create<PresentationRecord>(record)

    return toPresentation(saved)
}

async function deletePresentation(id: string): Promise<void> {
    await pb.collection('presentations').delete(id)
}

async function uploadThumbnail(presentationId: string, file: File): Promise<string> {
    const formData = new FormData()
    formData.append('thumbnail', file)

    const record = await pb.collection('presentations').update(
        presentationId,
        formData
    )

    return pb.files.getURL(record, record.thumbnail)
}

export {
    getPresentations,
    getPresentation,
    savePresentation,
    deletePresentation,
    uploadThumbnail,
}