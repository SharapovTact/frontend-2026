import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { PresentationsPage } from './pages/PresentationsPage'
import { EditorPage } from './pages/EditorPage'
import { PreviewPage } from './pages/PreviewPage'

function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <PresentationsPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/editor/:id?"
                    element={
                        <ProtectedRoute>
                            <EditorPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/view/:id"
                    element={
                        <ProtectedRoute>
                            <PreviewPage />
                        </ProtectedRoute>
                    }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export { AppRouter }