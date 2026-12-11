import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Images come from the WordPress site; /wp proxies to its uploads folder so they are same-origin
// (WebGL textures need that). vercel.json does the same in production.
const UPLOADS = 'https://linen-dugong-150136.hostingersite.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/wp': { target: UPLOADS, changeOrigin: true, rewrite: (p) => p.replace(/^\/wp/, '/wp-content/uploads') },
    },
  },
  preview: {
    proxy: {
      '/wp': { target: UPLOADS, changeOrigin: true, rewrite: (p) => p.replace(/^\/wp/, '/wp-content/uploads') },
    },
  },
})
