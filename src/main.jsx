import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
const { default: App } = import.meta.env.MODE === 'pages'
  ? await import('./PublicCatalog.jsx')
  : await import('./App.jsx')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
