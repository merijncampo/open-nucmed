import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolveBasePath, resolveSiteUrl } from './src/lib/site-url';

/**
 * One knob for a self-hosted domain.
 *
 * The origin is baked into the build: canonical links, og:url, og:image, the
 * sitemap, robots.txt and the JSON-LD. The default is not proof of a live site;
 * for a hospital running its own copy it is whatever
 * hostname they put in front of it. `SITE_URL` (or `.env`) sets it, and it is
 * exposed to the app as `import.meta.env.VITE_SITE_URL`, so `src/content/site.ts`
 * and the post-build scripts read exactly one value.
 *
 * Validation lives in src/lib/site-url.ts so the tests can exercise the same
 * rules the build enforces.
 */
// `||`, not `??`: the Dockerfile passes SITE_URL="" by default, and an empty
// string is not nullish — it would otherwise win over the fallback and produce
// an empty origin in every canonical URL.
const siteUrl = resolveSiteUrl(process.env.SITE_URL || process.env.VITE_SITE_URL);

// Expose the resolved value to the app and to the prerender/sitemap scripts.
process.env.VITE_SITE_URL = siteUrl;
process.env.SITE_URL = siteUrl;
const siteBase = resolveBasePath(process.env.SITE_BASE_PATH || process.env.VITE_SITE_BASE_PATH);
process.env.SITE_BASE_PATH = siteBase;

export default defineConfig({
  plugins: [react()],
  // Include the project prefix in bundle URLs when deploying to GitHub Pages.
  // Prerendered public asset links are relative to the page.
  base: `${siteBase}/`,
  define: {
    'import.meta.env.VITE_SITE_URL': JSON.stringify(siteUrl),
    'import.meta.env.VITE_SITE_BASE_PATH': JSON.stringify(siteBase),
  },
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
