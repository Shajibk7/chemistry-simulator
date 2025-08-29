import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // This line is important for GitHub Pages deployment.
  // It must match your GitHub repository name.
  base: '/chemistry-simulator/',
})
