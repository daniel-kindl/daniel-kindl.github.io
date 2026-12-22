import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'portfolio',
    compatibilityDate: '2026-12-22',
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
    domains: ['next.danielkindl.dev'],
    workersDev: false,
    previewUrls: false,
  },
});
