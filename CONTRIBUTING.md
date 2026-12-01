# 更新フロー（CONTRIBUTING）

このサイトのコンテンツ・運用更新は、原則として **Pull Request 経由** で行います。

## 基本フロー

1. 作業用ブランチを作る（例: `content/history-2026-12`）。
2. 変更する。
   - 年表（HISTORY）の追加・修正 → `src/data/history.json`（カテゴリは `categories.json`、固定カテゴリは各項目の `cat` フィールド）
   - NEWS・本文の修正 → 該当コンポーネント（`src/components/`）
   - 見た目の変更 → `src/styles/global.css`
   - 挙動の変更 → `src/scripts/modules/`（機能単位のモジュール）
3. ローカルで確認する。
   ```bash
   npm run build
   npm run check:jsonld
   npm run check:links
   npm test
   ```
4. PR を作成する（`.github/pull_request_template.md` のチェック項目を確認）。
5. CI（`.github/workflows/ci.yml`）が通ったら `main` へマージ → 自動デプロイ。

## 注意事項

- **事実の追加は出典を確認してから**。日付・実績・リンク先は、本人の公式ポストや公式発表で裏付けが取れたものだけを載せます。推測で URL を作らないでください。
- **インラインスクリプトを変更したら CSP ハッシュを再計算**してください。`src/layouts/BaseLayout.astro` の CSP（script-src）には、ページ内のインラインスクリプト（altPath / 同意ブートストラップ / gtag 設定 / JSON-LD / ローダー監視）の SHA-256 ハッシュを登録しています。内容が1文字でも変わると該当スクリプトがブロックされます。再計算は、ビルド後の `dist/index.html` から各インラインスクリプトを取り出して SHA-256（Base64）を求めます。
- **画像ファイルは `public/` に置く**。Actions デプロイでは `dist/` のみが公開されます。
- 「非公式ファンサイト」の明示と権利表記（Images & Characters © 321.inc / © 2026 Koqi）は変更しないでください。
- YouTube Data API のキーは、ウェブサイト制限＋API 制限を付けたうえでクライアント側に埋め込む現行方式を維持します（運営者の決定事項）。
