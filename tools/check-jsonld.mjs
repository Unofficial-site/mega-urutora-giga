// Validates every JSON-LD block in dist/index.html:
// each block must parse as JSON and declare @type (directly or via @graph).
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
if (blocks.length === 0) {
  console.error('check-jsonld: no JSON-LD blocks found');
  process.exit(1);
}
let ok = true;
blocks.forEach((raw, i) => {
  try {
    const data = JSON.parse(raw);
    const types = [];
    const collect = (node) => {
      if (Array.isArray(node)) node.forEach(collect);
      else if (node && typeof node === 'object') {
        if (node['@type']) types.push(node['@type']);
        if (node['@graph']) collect(node['@graph']);
      }
    };
    collect(data);
    if (types.length === 0) { ok = false; console.error(`block ${i}: no @type found`); }
    else console.log(`block ${i}: OK (${types.join(', ')})`);
  } catch (e) {
    ok = false;
    console.error(`block ${i}: JSON parse failed: ${e.message}`);
  }
});
console.log(`check-jsonld: ${blocks.length} blocks checked`);
process.exit(ok ? 0 : 1);
