import { getAuth, isAuthenticated } from './auth'
import { pb } from './pocketbase'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

async function uploadSlideImage(file: File, signal?: AbortSignal): Promise<string> {
    const user = getAuth()

    if (!user || !isAuthenticated()) {
        throw new Error('Войдите, чтобы загрузить изображение')
    }

    if (!file.type.startsWith('image/')) {
        throw new Error('Выберите файл изображения')
    }

    if (file.size > MAX_IMAGE_SIZE) {
        throw new Error('Размер изображения не должен превышать 5 МБ')
    }

    const formData = new FormData()
    formData.append('user_id', user.id)
    formData.append('file', file)

    const record = await pb.collection('slide_images').create<{ file: string }>(
        formData,
        { requestKey: null, signal }
    )

    return pb.files.getURL(record, record.file)
}

export { uploadSlideImage }
