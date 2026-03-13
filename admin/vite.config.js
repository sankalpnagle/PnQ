import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@hello-pangea/dnd': path.resolve(__dirname, 'node_modules/@hello-pangea/dnd'),
      '@mui/material/version': path.resolve(__dirname, 'src/shims/mui-material-version.js'),
    },
  },
})
