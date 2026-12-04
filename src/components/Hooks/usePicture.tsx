import { ChangeEvent, useCallback, useRef } from 'react'
import { useAppDispatch } from '../../store/hooks'
import { addImageObject, setSlideBackgroundImage } from '../../store/slices/presentationSlice'

const DEFAULT_POSITION = { x: 200, y: 150 }
const DEFAULT_SIZE = { width: 300, height: 200 }

type PictureTarget = 'object' | 'background'

function usePicture() {
    const dispatch = useAppDispatch()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const targetRef = useRef<PictureTarget>('object')

    const openFileDialog = (target: PictureTarget) => {
        targetRef.current = target
        fileInputRef.current?.click()
    }

    const handleAddPictureClick = () => {
        openFileDialog('object')
    }

    const handleBackgroundClick = () => {
        openFileDialog('background')
    }

    const handleFileChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]

        if (!file || !file.type.startsWith('image/')) {
            return
        }

        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result !== 'string') return

            if (targetRef.current === 'background') {
                dispatch(setSlideBackgroundImage(reader.result))
            } else {
                dispatch(addImageObject({
                    src: reader.result,
                    position: DEFAULT_POSITION,
                    size: DEFAULT_SIZE,
                }))
            }
        }
        reader.readAsDataURL(file)
    }, [dispatch])

    return {
        fileInputRef,
        handleAddPictureClick,
        handleBackgroundClick,
        handleFileChange,
    }
}

export { usePicture }