import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    // HMR through your Nginx proxy on 443
    hmr: {protocol: 'wss', clientPort: 443 },
	// historyApiFallback: true,
  },
  resolve: {
    alias: { '@': '/src' }
  }
})
