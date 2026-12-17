import { useState } from 'react'
import type { Presentation } from '../../types/presentation'
import { validatePresentation } from '../../utils/validate'
import { Toast } from '../Toast/Toast'
import styles from './ExportButton.module.css'

type ExportButtonProps = {
    presentation: Presentation
}

type ToastState = {
    message: string
    type: 'success' | 'error'
} | null

function ExportButton({ presentation }: ExportButtonProps) {
    const [toast, setToast] = useState<ToastState>(null)

    const handleExport = () => {
        const validation = validatePresentation(presentation)

        if (!validation.ok) {
            setToast({
                message: `Экспорт невозможен: ${validation.errors.join('; ')}`,
                type: 'error',
            })
            return
        }

        let objectUrl: string | null = null

        try {
            const json = JSON.stringify(validation.data, null, 2)
            const blob = new Blob([json], { type: 'application/json' })
            objectUrl = URL.createObjectURL(blob)

            const link = document.createElement('a')
            const safeName = presentation.name
                .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
                .trim() || 'presentation'

            link.href = objectUrl
            link.download = `${safeName}.json`
            document.body.appendChild(link)
            link.click()
            link.remove()

            setToast({
                message: 'Презентация сохранена в JSON-файл',
                type: 'success',
            })
        } catch {
            setToast({ message: 'Ошибка при сохранении JSON-файла', type: 'error' })
        } finally {
            if (objectUrl) {
                const urlToRevoke = objectUrl
                window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 0)
            }
        }
    }

    return (
        <>
            <button
                className={styles.button}
                type="button"
                onClick={handleExport}
            >
                Скачать JSON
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

export { ExportButton }
