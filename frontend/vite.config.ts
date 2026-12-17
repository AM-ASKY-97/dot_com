import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Laravel's CORS settings only allow this port, so fail instead of picking another.
    port: 5173,
    strictPort: true,
  },
})
