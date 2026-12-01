# 変更履歴（CHANGELOG）

形式は Keep a Changelog に準じます。バージョンは `vYYYY.MM.DD` のタグ規則（CONTRIBUTING 参照）。

## [v2026.12.02] - 2026-12-02

### 変更（内部構造・見た目の変更なし）
- 埋め込み base64 画像（15種）を `public/` の実ファイルへ切り出し、重複を排除。JS バンドルを約2.0MB→約33KB、HTML を約1.62MB→約59KB、dist 合計を約3.71MB→約2.0MBに削減
- 画像最適化: S25/S26/S27・ロゴ類・ogp を同寸のまま再圧縮、favicon.ico を PNG 圧縮エントリのマルチサイズに再構築（421KB→151KB）
- プリフェッチ専用モジュール（13-connection）を window load 後の動的 import に分離
- CSS デザイントークン（色・余白・タイポグラフィ・角丸・影・アニメーション時間）を `:root` に集約（値は不変）。印刷用スタイルを追加（画面表示は不変）
- UI クローム文言を `src/i18n/ja.json` に分離（表示文言は不変）

### 追加
- GA4 イベント計測（外部リンククリック、動画ファサード再生、同意選択、クライアントエラー）。同意がある場合のみ送信（ANALYTICS.md）
- クライアントエラー収集の最小実装（ローカル保持＋同意時のみ送信）
- データスキーマ検証 `tools/validate-data.mjs`（ビルド前段と CI で実行）と型定義 `src/data/types.ts`
- Playwright テスト拡充: 操作系（メニュー/衣装/同意拒否/Esc/X フォールバック）、状態・履歴、縮退運転（外部全断）、ビジュアルリグレッション、プロジェクトを Chromium デスクトップ / モバイル WebKit / モバイル Chromium に拡大
- robots.txt に AI 学習クローラーの拒否方針を明記（検索インデックスは許可）
- 構造化データに HISTORY の ItemList を追加
- ドキュメント: TECH_SPEC / RUNBOOK / CONTRIBUTING の拡充、SECURITY.md、ANALYTICS.md、ASSETS.md、OUTSOURCING.md、ACCOUNT_RECOVERY.md、docs/adr/、docs/tone-and-manner.md、docs/a11y-checklist.md、Dependabot 設定、PR プレビュー用ワークフロー雛形

### 文言（表現の明確化のみ・2件）
- X 埋め込みフォールバック: 「埋め込み表示を読み込めない場合は、」→「ポストの埋め込みを読み込めませんでした。」
- 動画フォールバック: 「動画を読み込めませんでした。YouTubeで見る →」→「動画を読み込めませんでした。お手数ですが、YouTubeで見る →からご覧ください。」

### 日付
- 最終更新日・JSON-LD dateModified・sitemap lastmod を 2026-12-02 に繰り上げ
