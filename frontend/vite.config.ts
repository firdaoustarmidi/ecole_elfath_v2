import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En dev, /api et /sanctum sont redirigés vers Laravel (php artisan serve → :8000).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/sanctum': 'http://localhost:8000',
      '/storage': 'http://localhost:8000',
    },
  },
})
