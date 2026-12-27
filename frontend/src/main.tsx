/**
 * Frontend Entry Point
 * Sets up React Query (API caching), React Router (page URLs),
 * global matte pastel styles, and toast notifications.
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './styles/globals.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(252, 253, 255, 0.96)',
              color: '#3A4250',
              border: '1px solid #CFD8E3',
              boxShadow: '0 10px 28px rgba(92, 102, 119, 0.12)',
              backdropFilter: 'blur(20px)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#4F7D70', secondary: '#E8F0ED' },
            },
            error: {
              iconTheme: { primary: '#9B5F69', secondary: '#F5EAEC' },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
