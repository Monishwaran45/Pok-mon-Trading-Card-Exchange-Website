import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { initSentry } from './utils/sentry'
import { ErrorBoundary } from './components/common'
import { trackPageLoad, trackWebVitals } from './utils/performance'

// Initialize Sentry
initSentry()

// Initialize performance tracking
trackPageLoad()
trackWebVitals()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
)
