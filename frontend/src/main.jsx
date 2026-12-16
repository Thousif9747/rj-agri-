import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Application render failed', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <main className="min-h-screen bg-[#f7f6f1] px-6 py-20 text-slate-900">
        <section className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 shadow-xl">
          <p className="text-sm font-semibold text-red-600">The storefront could not load</p>
          <h1 className="mt-2 text-2xl font-bold">A page component encountered an error.</h1>
          <pre className="mt-5 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-white">
            {this.state.error?.message || 'Unknown rendering error'}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"
          >
            Reload storefront
          </button>
        </section>
      </main>
    )
  }
}

// Register the Firebase messaging worker when Firebase is configured.
if ('serviceWorker' in navigator) {
  if (import.meta.env.VITE_FIREBASE_API_KEY) {
    navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/firebase-cloud-messaging-push-scope',
    }).catch(() => {
      // Unsupported/private browser contexts can reject registration.
    })
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>
)
