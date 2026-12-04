import { useEffect } from "react"
import { Slide } from "../../types/slide"
import { useAppDispatch, useAppSelector } from "../../store/hooks"
import { clearSelection as clearSelectionAction, setSelectedObjects } from "../../store/slices/presentationSlice"
import { getSelectedObjectIds } from "../../store/slices/selectors"

type UseSelectArgs = {
    activeSlide: Slide | undefined
}

function useSelect({ activeSlide }: UseSelectArgs) {
    const dispatch = useAppDispatch()
    const selectedIds = useAppSelector(getSelectedObjectIds)
    const activeSlideID = activeSlide?.id

    const setSelectedIds = (ids: string[]) => {
        dispatch(setSelectedObjects(ids))
    }

    const clearSelection = () => {
        if (selectedIds.length > 0) {
            dispatch(clearSelectionAction())
        }
    }

    useEffect(() => {
        clearSelection()
    }, [activeSlideID])

    return {
        selectedIds,
        setSelectedIds,
        clearSelection,
    }
}

export { useSelect }