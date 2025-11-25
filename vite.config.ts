import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate React and React DOM into their own chunk
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          // Separate icon library (lucide-react can be large)
          'icons': ['lucide-react'],
        },
      },
    },
    // Increase chunk size warning limit to 600 KB (optional)
    chunkSizeWarningLimit: 600,
  },
})
