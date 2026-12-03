// Checks that local references (href/src) in dist/index.html resolve to
// files inside dist/. External URLs and data URIs are skipped.
// Image assets that fail to resolve are reported as warnings (the
// altPath fallback in BaseLayout can still rescue root-relative image
// paths at runtime), everything else as errors.
import { readFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
const html = await readFile(join(distDir, 'index.html'), 'utf8');
const dataJs = await readFile(join(distDir, 'data.js'), 'utf8').catch(() => '');

const refs = new Set();
for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) refs.add(m[1]);
for (const m of dataJs.matchAll(/https?:\/\/[^"'\s]+/g)) refs.add(m[0]); // external only; informational

const IMAGE_EXT = /\.(webp|png|jpe?g|ico|gif|svg)$/i;
let errors = 0;
let warnings = 0;
for (const ref of refs) {
  if (/^(https?:|data:|mailto:|#|\/\/)/.test(ref)) continue;
  const clean = ref.split('#')[0].split('?')[0];
  if (!clean) continue;
  // Absolute paths carry the site base (/mega-urutora-giga/); strip it.
  const rel = clean.replace(/^\//, '').replace(/^mega-urutora-giga\//, '');
  const target = join(distDir, rel);
  try {
    await access(target);
  } catch {
    if (IMAGE_EXT.test(clean)) {
      warnings++;
      console.warn(`warn: image not in dist (expected in repo root / public/): ${clean}`);
    } else {
      errors++;
      console.error(`error: unresolved local reference: ${clean}`);
    }
  }
}
console.log(`check-links: ${refs.size} refs, ${errors} errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
