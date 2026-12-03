import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    chunkSizeWarningLimit: 1500,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/getAllCourses': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/getAllSpecializations': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/getAllColleges': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/forget': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/verify-otp': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/resend-otp': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
