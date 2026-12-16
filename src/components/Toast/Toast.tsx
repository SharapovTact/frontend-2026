import { useCallback, useEffect, useRef, useState } from 'react'
import styles from './Toast.module.css'

type ToastProps = {
    message: string
    type: 'success' | 'error' | 'info'
    onClose: () => void
}

function Toast({ message, type, onClose }: ToastProps) {
    const [isVisible, setIsVisible] = useState(true)
    const onCloseRef = useRef(onClose)
    onCloseRef.current = onClose

    const closeToast = useCallback(() => {
        setIsVisible(false)
        onCloseRef.current()
    }, [])

    useEffect(() => {
        const timer = window.setTimeout(closeToast, 3000)

        return () => {
            window.clearTimeout(timer)
        }
    }, [closeToast, message, type])

    if (!isVisible) {
        return null
    }

    return (
        <div
            className={`${styles.toast} ${styles[type]}`}
            role={type === 'error' ? 'alert' : 'status'}
            aria-live={type === 'error' ? 'assertive' : 'polite'}
        >
            <span>{message}</span>
            <button
                className={styles.closeButton}
                type="button"
                aria-label="Закрыть уведомление"
                onClick={closeToast}
            >
                ×
            </button>
        </div>
    )
}

export { Toast }
export type { ToastProps }
