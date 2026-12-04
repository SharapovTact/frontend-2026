import type { Presentation } from '../../types/presentation'
import styles from './SlideList.module.css'
import { SlidePreview } from '../SlidePreview/SlidePreview'
import { useAppDispatch } from '../../store/hooks'
import { setActiveSlide } from '../../store/slices/presentationSlice'

type SlideListProps = {
    presentation: Presentation
}

function SlideList({ presentation }: SlideListProps) {
    const dispatch = useAppDispatch()

    return (
        <aside className={styles.slideList}>
            {presentation.slides.map((slide, index) => {
                return (
                    <div key={slide.id} className={styles.item}>
                        <span className={styles.itemNumber}>{index + 1}</span>
                        <div
                            className={styles.wrapper}
                            onClick={() => {
                                dispatch(setActiveSlide(slide.id))
                            }}
                        >
                            <SlidePreview slide={slide} />
                        </div>
                    </div>
                )
            })}
        </aside>
    );
}

export { SlideList };