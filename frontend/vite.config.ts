import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// Django serves /api, /admin and /static; React never uses those prefixes (FA-23).
const django = 'http://127.0.0.1:8000'

export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': django,
      '/admin': django,
      '/static': django,
    },
  },
})
