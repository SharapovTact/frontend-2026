import { configureStore, type Middleware } from '@reduxjs/toolkit'
import presentationReducer, { type PresentationState } from './slices/presentationSlice'
import historyReducer, { clearHistory, pushHistory } from './slices/historySlice'
import serverReducer from './slices/serverSlice'

type MiddlewareState = {
    presentation: PresentationState
}

const historyMiddleware: Middleware<object, MiddlewareState> = (storeApi) => {return (next) => {return (action) => {
            const prevPresentation = storeApi.getState().presentation.presentation
            const result = next(action)
            const nextPresentation = storeApi.getState().presentation.presentation
            if (typeof action === 'object' && action !== null && 'type' in action) {
                if (action.type === 'presentation/setPresentation') {
                    storeApi.dispatch(clearHistory())
                } else if (
                    action.type !== 'presentation/syncPresentationFromHistory'
                    && action.type !== 'presentation/setPresentationId'
                    && prevPresentation !== null
                    && nextPresentation !== null && prevPresentation !== nextPresentation) {
                    storeApi.dispatch(pushHistory(prevPresentation))
                }
            }
            return result
        }
    }
}

export const store = configureStore({
    reducer: {
        presentation: presentationReducer,
        history: historyReducer,
        server: serverReducer,
    },
    middleware: (getDefaultMiddleware) => {
        return getDefaultMiddleware().concat(historyMiddleware)
    },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch