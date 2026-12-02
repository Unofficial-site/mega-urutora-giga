// ビルド後処理：dist の HTML の CSP メタにあるプレースホルダ
// __INLINE_SCRIPT_HASHES__ を、その HTML 内のインラインスクリプトから
// 自動計算した SHA-256 ハッシュ列に置き換える。
// プレースホルダが無いファイルは一切変更しない（移行前の現行ビルドでも安全）。
// 使い方: node tools/inject-csp-hashes.mjs [distDir]（既定: dist）
import { readFileSync, writeFileSync } from 'node:fs';
import { PLACEHOLDER, findHtmlFiles, extractInlineScripts, sha256b64 } from './csp-common.mjs';

const distDir = process.argv[2] ?? 'dist';
let replaced = 0;

for (const file of findHtmlFiles(distDir)) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes(PLACEHOLDER)) continue;
  const seen = new Set();
  const hashes = [];
  for (const body of extractInlineScripts(html)) {
    const h = sha256b64(body);
    if (!seen.has(h)) {
      seen.add(h);
      hashes.push(`'sha256-${h}'`);
    }
  }
  writeFileSync(file, html.split(PLACEHOLDER).join(hashes.join(' ')), 'utf8');
  replaced++;
  console.log(`${file}: ${hashes.length} 件のハッシュを注入`);
}

console.log(
  replaced === 0
    ? 'プレースホルダのある HTML はありませんでした（現行の手動ハッシュ運用のままです）。'
    : `${replaced} ファイルにハッシュを注入しました。`,
);
