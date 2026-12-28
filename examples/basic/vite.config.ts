import { tanstackRouter } from '@tanstack/router-plugin/vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import { vixum } from 'vite-plugin-vixum'

// The browser opens the axum server, which proxies modules and assets here. The HMR socket is the
// one connection it makes to Vite itself, so the client needs Vite's own address.
const vite = { host: '127.0.0.1', port: 5173 }

const root = import.meta.dirname

export default defineConfig({
  root,
  plugins: [
    vixum({ routeTree: resolve(root, 'app/routes.gen.ts') }),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      routesDirectory: resolve(root, 'app/routes'),
      generatedRouteTree: resolve(root, 'app/routes.gen.ts')
    }),
    react()
  ],
  build: {
    manifest: true,
    rolldownOptions: { input: resolve(root, 'app/main.tsx') }
  },
  server: {
    ...vite,
    strictPort: true,
    hmr: { host: vite.host, clientPort: vite.port }
  }
})
