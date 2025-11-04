import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(() => {
  return {
    plugins: [react()],
    base: '/',   // 👈 make asset URLs absolute
    server: {
      host: '0.0.0.0',  // Needed for Docker
      port: 5173,
      strictPort: true,
    }
  }
})
