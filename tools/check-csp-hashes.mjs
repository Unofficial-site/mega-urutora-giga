// CSP ハッシュ検証：dist の HTML について、
// 「CSP メタに登録されたハッシュ集合」と「インラインスクリプトから再計算した集合」が
// 完全一致するかを確認する。不一致・プレースホルダ残り・CSP メタ欠落は非ゼロ終了。
// CI のゲートとして使う想定（npm run check:csp）。
// 使い方: node tools/check-csp-hashes.mjs [distDir]（既定: dist）
import { readFileSync } from 'node:fs';
import { PLACEHOLDER, findHtmlFiles, computedHashSet, cspHashSet } from './csp-common.mjs';

const distDir = process.argv[2] ?? 'dist';
let failed = false;

for (const file of findHtmlFiles(distDir)) {
  const html = readFileSync(file, 'utf8');
  if (html.includes(PLACEHOLDER)) {
    console.error(`${file}: プレースホルダ ${PLACEHOLDER} が残っています（inject 未実行）`);
    failed = true;
    continue;
  }
  const registered = cspHashSet(html);
  if (registered === null) {
    console.error(`${file}: CSP メタが見つかりません`);
    failed = true;
    continue;
  }
  const computed = computedHashSet(html);
  const missing = [...computed].filter((h) => !registered.has(h));
  const extra = [...registered].filter((h) => !computed.has(h));
  if (missing.length === 0 && extra.length === 0) {
    console.log(`${file}: OK（ハッシュ ${computed.size} 件が一致）`);
  } else {
    failed = true;
    console.error(`${file}: ハッシュ集合が不一致です`);
    for (const h of missing) console.error(`  CSP に未登録: 'sha256-${h}'`);
    for (const h of extra) console.error(`  実在しないスクリプトの登録: 'sha256-${h}'`);
  }
}

if (failed) {
  console.error('check:csp 失敗');
  process.exit(1);
}
console.log('check:csp 成功');
