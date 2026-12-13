import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

const apiOrigin = process.env.API_ORIGIN || 'http://localhost:4000';

// Preview sandbox: the app is served through a proxy whose hostname carries the
// rotating sandbox id, so allow the wildcard domain only in preview mode.
const previewAllowedHosts =
  process.env.BASE44_PREVIEW_MODE === '1' && process.env.BASE44_SANDBOX_HOST_DOMAIN
    ? [`.${process.env.BASE44_SANDBOX_HOST_DOMAIN}`]
    : [];

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(process.cwd(), 'src') },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    ...(previewAllowedHosts.length ? { allowedHosts: previewAllowedHosts } : {}),
    watch: { usePolling: true, interval: 300 },
    proxy: {
      '/api': { target: apiOrigin, changeOrigin: false },
      '/uploads': { target: apiOrigin, changeOrigin: false },
    },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1600,
  },
});
