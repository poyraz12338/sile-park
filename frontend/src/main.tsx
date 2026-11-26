import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { queryClient } from './lib/queryClient'
import { StoreProvider } from './lib/store'
import { Toaster } from './components/ui/sonner'
import { registerPWA } from './lib/pwa'

registerPWA()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <StoreProvider>
          <App />
          <Toaster theme="dark" position="bottom-right" offset={{ bottom: 90 }} mobileOffset={{ bottom: 90 }} />
        </StoreProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)
