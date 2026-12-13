import { defineConfig } from 'cf/config';

/**
 * Cloudflare Workers static-assets deploy of the static export in out/
 * (`pnpm deploy:cloudflare`). There is no Worker script: every request is
 * served from the uploaded files.
 *
 * - htmlHandling `auto-trailing-slash` matches `trailingSlash: true` in
 *   next.config.ts: /pdf/merge/ serves out/pdf/merge/index.html.
 * - notFoundHandling `404-page` serves out/404.html with a 404 status.
 * - Response headers come from vercel.json, written to out/_headers by
 *   scripts/cloudflare-headers.mjs.
 */
export default defineConfig({
  worker: {
    name: 'openjellykit',
    compatibilityDate: '2026-12-13',
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
  },
});
