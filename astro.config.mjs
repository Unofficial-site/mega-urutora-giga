import { defineConfig } from 'astro/config';

// GitHub Pages (project site) — https://unofficial-site.github.io/mega-urutora-giga/
// compressHTML is disabled so the delivered HTML (including the inline
// scripts whose SHA-256 hashes are registered in the CSP) stays byte-stable.
export default defineConfig({
  site: 'https://unofficial-site.github.io',
  base: '/mega-urutora-giga/',
  compressHTML: false,
  build: {
    inlineStylesheets: 'never',
  },
});
