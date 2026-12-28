import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/chonburi/400.css'
import '@fontsource-variable/anuphan/index.css'
import '@fontsource/ibm-plex-mono/400.css'
import './styles/base.css'
import './styles/chrome.css'
import './styles/hero.css'
import './styles/cut.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
