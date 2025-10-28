import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    host: '0.0.0.0',
    allowedHosts: ['localhost', '127.0.0.1', 'frontend'],
    // HMR through your Nginx proxy on 443
    hmr: { host: 'localhost', protocol: 'wss', port: 443 },
  },
  resolve: {
    alias: { '@': '/src' }
  }
})
