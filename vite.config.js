import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Keeps your network broadcasting active ('0.0.0.0')
    allowedHosts: [
      '192.168.10.34.nip.io',
      '10.0.0.149.nip.io' // Whitelists the magic DNS
    ]
  }
})
