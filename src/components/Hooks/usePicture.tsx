import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ClientResponseError } from 'pocketbase'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { addImageObject, setSlideBackgroundImage } from '../../store/slices/presentationSlice'
import { getActiveSlide } from '../../store/slices/selectors'
import { uploadSlideImage } from '../../services/storage'

const DEFAULT_POSITION = { x: 200, y: 150 }
const DEFAULT_SIZE = { width: 300, height: 200 }

type PictureTarget = 'object' | 'background'

function usePicture() {
    const dispatch = useAppDispatch()
    const activeSlideId = useAppSelector(getActiveSlide)?.id
    const fileInputRef = useRef<HTMLInputElement>(null)
    const targetRef = useRef<PictureTarget>('object')
    const uploadRef = useRef<{ isCancelled: boolean } | null>(null)
    const [isUploading, setIsUploading] = useState(false)
    const [uploadError, setUploadError] = useState<string | null>(null)

    useEffect(() => {
        return () => {
            if (uploadRef.current) {
                uploadRef.current.isCancelled = true
            }
        }
    }, [])

    const openFileDialog = (target: PictureTarget) => {
        if (!activeSlideId || isUploading) {
            return
        }

        targetRef.current = target
        fileInputRef.current?.click()
    }

    const handleAddPictureClick = () => {
        openFileDialog('object')
    }

    const handleBackgroundClick = () => {
        openFileDialog('background')
    }

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0]
        const target = targetRef.current
        const slideId = activeSlideId
        event.currentTarget.value = ''

        if (!file || !slideId || uploadRef.current) {
            return
        }

        const upload = { isCancelled: false }
        uploadRef.current = upload
        setUploadError(null)
        setIsUploading(true)

        try {
            const src = await uploadSlideImage(file)

            if (upload.isCancelled) {
                return
            }

            if (target === 'background') {
                dispatch(setSlideBackgroundImage({ src, slideId }))
            } else {
                dispatch(addImageObject({
                    src,
                    slideId,
                    position: DEFAULT_POSITION,
                    size: DEFAULT_SIZE,
                }))
            }
        } catch (error) {
            if (!upload.isCancelled) {
                setUploadError(
                    error instanceof Error && !(error instanceof ClientResponseError)
                        ? error.message
                        : 'Не удалось загрузить изображение'
                )
            }
        } finally {
            uploadRef.current = null
            if (!upload.isCancelled) {
                setIsUploading(false)
            }
        }
    }

    return {
        fileInputRef,
        handleAddPictureClick,
        handleBackgroundClick,
        handleFileChange,
        isUploading,
        uploadError,
        clearUploadError: () => setUploadError(null),
    }
}

export { usePicture }
