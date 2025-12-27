import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
	build: {
		target: "esnext",
	},
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    // HMR through your Nginx proxy on 1025
    hmr: {protocol: 'wss', clientPort: 1025 },
	// historyApiFallback: true,
  },
  resolve: {
    alias: { '@': '/src' }
  }
})
