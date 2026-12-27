import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './fonts.css'
import './index.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

// The build puts the finished landing page inside #root (see seo/plugin.js).
// index.html sets data-fresh when this visitor needs a different first view.
const { dataset } = document.documentElement
if ('fresh' in dataset) {
  root.textContent = ''
  delete dataset.fresh
}
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
