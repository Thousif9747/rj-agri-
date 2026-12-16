import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: ['icons/logo-*.png', 'icons/festival-2026-*.png'],
      manifest: {
        name: 'RJ Agri Mart',
        short_name: 'RJ Agri',
        description: 'Farm Fresh Agricultural Products Online',
        theme_color: '#2d5a3d',
        background_color: '#fafbf8',
        display: 'standalone',
        icons: [
          { src: 'icons/festival-2026-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/festival-2026-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:8000' },
  },
  build: { outDir: 'dist', sourcemap: false },
})
