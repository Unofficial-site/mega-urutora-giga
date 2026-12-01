## 変更内容

<!-- 何を・なぜ変更したか -->

## 種別

- [ ] コンテンツ更新（NEWS / HISTORY / リンク等）→ 原則 `src/data/` のみの変更
- [ ] デザイン・レイアウト変更
- [ ] 機能追加・修正（`src/scripts/` / コンポーネント）
- [ ] ドキュメント・運用（`.github/` / `*.md`）

## 確認事項

- [ ] `npm run build` が成功する
- [ ] `npm run check:jsonld` / `npm run check:links` が通る
- [ ] 主要機能に影響がない（ローダー / メニュー / HISTORY / FAQ / GUIDELINE / 同意バナー）
- [ ] インラインスクリプトを変更した場合、CSP の SHA-256 ハッシュを再計算して `src/layouts/BaseLayout.astro` の CSP に反映した
- [ ] 新しい事実（日付・実績・リンク等）には出典があり、未確認の情報を追加していない
- [ ] 「非公式ファンサイト」の明示と権利表記（Images & Characters © 321.inc）を維持している
