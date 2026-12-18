import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/three/build/three.core')) return 'geometry'
          if (id.includes('/three/build/')) return 'webgl'
          if (id.includes('/gsap/') || id.includes('/lenis/')) return 'motion'
          if (id.includes('/react-dom/') || id.includes('/react/'))
            return 'react'
        },
      },
    },
  },
})
