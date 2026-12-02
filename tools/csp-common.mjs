// CSP ハッシュ自動化の共通処理。
// dist の HTML から「src を持たないインライン <script>」を取り出し、
// SHA-256（Base64）を計算する。JSON-LD（application/ld+json）も対象に含める
// （現行 CSP が FAQ の JSON-LD ハッシュを登録している運用に合わせる）。
import { createHash } from 'node:crypto';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const PLACEHOLDER = '__INLINE_SCRIPT_HASHES__';

export function findHtmlFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...findHtmlFiles(p));
    else if (name.endsWith('.html')) out.push(p);
  }
  return out.sort();
}

// src 属性のない <script> の本文一覧（文書順）
export function extractInlineScripts(html) {
  const bodies = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    if (/\bsrc\s*=/.test(m[1])) continue;
    bodies.push(m[2]);
  }
  return bodies;
}

export function sha256b64(text) {
  return createHash('sha256').update(text, 'utf8').digest('base64');
}

// HTML 内のインラインスクリプトから計算したハッシュ集合
export function computedHashSet(html) {
  return new Set(extractInlineScripts(html).map(sha256b64));
}

// CSP メタに登録されている 'sha256-...' の集合
export function cspHashSet(html) {
  const meta = html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]*)"/);
  if (!meta) return null;
  const set = new Set();
  for (const m of meta[1].matchAll(/'sha256-([^']+)'/g)) set.add(m[1]);
  return set;
}
