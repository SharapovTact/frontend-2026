import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit'
import {
    deletePresentation,
    getPresentation,
    getPresentations,
    savePresentation,
} from '../../services/presentation'

const fetchPresentations = createAsyncThunk('server/fetchPresentations', getPresentations)
const fetchPresentation = createAsyncThunk('server/fetchPresentation', getPresentation)
const createPresentationAsync = createAsyncThunk('server/createPresentation', savePresentation)
const savePresentationAsync = createAsyncThunk('server/savePresentation', savePresentation)
const removePresentationAsync = createAsyncThunk('server/removePresentation', deletePresentation)

type ServerState = {
    status: 'idle' | 'loading' | 'saving' | 'error'
    error: string | null
    requestId: string | null
}

const initialState: ServerState = {
    status: 'idle',
    error: null,
    requestId: null,
}

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addMatcher(
                isAnyOf(fetchPresentations.pending, fetchPresentation.pending),
                (state, action) => {
                    state.status = 'loading'
                    state.error = null
                    state.requestId = action.meta.requestId
                }
            )
            .addMatcher(
                isAnyOf(createPresentationAsync.pending, savePresentationAsync.pending, removePresentationAsync.pending),
                (state, action) => {
                    state.status = 'saving'
                    state.error = null
                    state.requestId = action.meta.requestId
                }
            )
            .addMatcher(
                isAnyOf(
                    fetchPresentations.fulfilled,
                    fetchPresentation.fulfilled,
                    createPresentationAsync.fulfilled,
                    savePresentationAsync.fulfilled,
                    removePresentationAsync.fulfilled
                ),
                (state, action) => {
                    if (state.requestId === action.meta.requestId) {
                        state.status = 'idle'
                        state.requestId = null
                    }
                }
            )
            .addMatcher(
                isAnyOf(
                    fetchPresentations.rejected,
                    fetchPresentation.rejected,
                    createPresentationAsync.rejected,
                    savePresentationAsync.rejected,
                    removePresentationAsync.rejected
                ),
                (state, action) => {
                    if (state.requestId === action.meta.requestId) {
                        state.status = 'error'
                        state.error = action.error.message ?? 'Ошибка запроса'
                        state.requestId = null
                    }
                }
            )
    },
})

export {
    fetchPresentations,
    fetchPresentation,
    createPresentationAsync,
    savePresentationAsync,
    removePresentationAsync,
}

export default serverSlice.reducer
