import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Gebaut wird direkt in das Portfolio (statisch auf GitHub Pages).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../../portfolio/projekte/rebote',
    emptyOutDir: true,
    assetsDir: 'assets',
  },
})
