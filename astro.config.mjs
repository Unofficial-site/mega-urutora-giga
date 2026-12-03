import { defineConfig } from 'astro/config';

// GitHub Pages with custom domain — https://megaurtr-fan.com/
// compressHTML is disabled so the delivered HTML (including the inline
// scripts whose SHA-256 hashes are registered in the CSP) stays byte-stable.
export default defineConfig({
  site: 'https://megaurtr-fan.com',
  base: '/',
  compressHTML: false,
  build: {
    inlineStylesheets: 'never',
  },
});
