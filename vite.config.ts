import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Root-absolute asset URLs: bundle chunks are referenced as /assets/... which
  // works at any route depth on any origin (preview sandbox, CDN, self-hosted).
  // References to public/ files are rewritten to relative paths by prerender.tsx
  // so the same build also runs from a sub-path.
  base: '/',
  server: {
    host: true,
    port: 3000,
    strictPort: false,
    // Allow Arena preview hosts and any tunnelled origin.
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 4173,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist/client',
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        // Split the framework into its own long-cacheable chunk. Rolldown (Vite 8)
        // wants a function here rather than an object map.
        manualChunks: (id: string) =>
          /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)
            ? 'react'
            : undefined,
      },
    },
  },
});
