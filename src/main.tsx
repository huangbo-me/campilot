import { createRoot } from 'react-dom/client'
import { App } from './App'
import { restoreDraft } from './store/draft'
restoreDraft().then(() => createRoot(document.getElementById('root')!).render(<App />))
