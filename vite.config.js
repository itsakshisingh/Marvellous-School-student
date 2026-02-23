import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // external access ke liye
    port: 7890,
    strictPort: true,
    allowedHosts: ['marvellousteacher.bhoomi.cloud'],
  }
})
