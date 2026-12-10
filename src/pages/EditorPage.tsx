import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import type { Presentation } from '../types/presentation'
import { App } from '../components/App/App'
import { createPresentation } from '../functions/presentation'
import { addSlide } from '../functions/slide'
import { generateId } from '../functions/common'
import { getPresentation } from '../services/presentation'
import { useAppDispatch } from '../store/hooks'
import { setPresentation } from '../store/slices/presentationSlice'

function EditorPage() {
    const { id } = useParams<{ id: string }>()
    const dispatch = useAppDispatch()

    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let isCancelled = false

        const loadPresentation = async () => {
            setIsLoading(true)
            setError(null)

            try {
                let presentation: Presentation

                if (id) {
                    presentation = await getPresentation(id)
                } else {
                    presentation = createPresentation(
                        'Новая презентация',
                        ''
                    )
                    presentation = addSlide(presentation, generateId())
                }

                if (!isCancelled) {
                    dispatch(setPresentation(presentation))
                }
            } catch {
                if (!isCancelled) {
                    setError('Не удалось загрузить презентацию')
                }
            } finally {
                if (!isCancelled) {
                    setIsLoading(false)
                }
            }
        }

        void loadPresentation()

        return () => {
            isCancelled = true
        }
    }, [id, dispatch])

    if (isLoading) {
        return <div style={{ padding: 24 }}>Загрузка...</div>
    }

    if (error) {
        return (
            <div style={{ padding: 24 }}>
                <p>{error}</p>
                <Link to="/">Вернуться к списку</Link>
            </div>
        )
    }

    return <App/>
}

export { EditorPage }