import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'

// Self-hosted fonts (no Google Fonts request)
import '@fontsource-variable/inter-tight'
import '@fontsource/geist-sans/400.css'
import '@fontsource/geist-sans/500.css'
import '@fontsource/geist-sans/600.css'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'

import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './app/ThemeProvider.jsx'
import { AuthProvider } from './app/AuthProvider.jsx'
import { queryClient } from './app/queryClient.js'
import { ToastProvider } from './components/ui/ToastProvider.jsx'
import { LoadingOverlayProvider } from './components/ui/LoadingOverlay.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <LoadingOverlayProvider>
                <App />
              </LoadingOverlayProvider>
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
