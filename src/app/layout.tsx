import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'Salud+ | Portal del Paciente',
  description: 'Sistema Web Inteligente de Atención Médica — Accede a tus citas, historial y orientación médica digital.',
  icons: { icon: '/favicon.ico' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: '500',
            },
            success: {
              style: { background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' },
            },
            error: {
              style: { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca' },
            },
          }}
        />
      </body>
    </html>
  )
}
