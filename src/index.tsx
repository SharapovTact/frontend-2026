import './index.css'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { store } from './store'
import { createTestPresentation } from './data'
import { setPresentation } from './store/slices/presentationSlice'
import { App } from './components/App/App'

const initialData = createTestPresentation()
store.dispatch(setPresentation(initialData))

const root = createRoot(document.getElementById('root')!)
root.render(
    <Provider store={store}>
        <App />
    </Provider>
)