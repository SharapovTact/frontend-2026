import { useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { validatePresentation } from '../../utils/validate'
import { Toast } from '../Toast/Toast'
import styles from './ImportButton.module.css'

type ToastState = {
    message: string
    type: 'success' | 'error'
} | null

function ImportButton() {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const navigate = useNavigate()
    const [toast, setToast] = useState<ToastState>(null)

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]

        if (!file) {
            return
        }

        try {
            const text = await file.text()
            let parsed: unknown

            try {
                parsed = JSON.parse(text)
            } catch {
                setToast({ message: 'Файл не содержит корректный JSON', type: 'error' })
                return
            }

            const validation = validatePresentation(parsed)

            if (!validation.ok) {
                setToast({
                    message: `Неверная структура презентации: ${validation.errors.join('; ')}`,
                    type: 'error',
                })
                return
            }

            const presentation = { ...validation.data, id: '' }
            navigate('/editor', { state: { importedPresentation: presentation } })
        } catch {
            setToast({ message: 'Не удалось прочитать файл', type: 'error' })
        } finally {
            event.target.value = ''
        }
    }

    return (
        <>
            <input
                ref={fileInputRef}
                className={styles.fileInput}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                aria-label="Выбрать JSON-файл презентации"
            />
            <button
                className={styles.button}
                type="button"
                onClick={() => fileInputRef.current?.click()}
            >
                Загрузить JSON
            </button>
            {toast && (
                <Toast
                    key={`${toast.type}-${toast.message}`}
                    {...toast}
                    onClose={() => setToast(null)}
                />
            )}
        </>
    )
}

export { ImportButton }
