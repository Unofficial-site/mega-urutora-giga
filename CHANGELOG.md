# 変更履歴（CHANGELOG）

形式は Keep a Changelog に準じます。バージョンは `vYYYY.MM.DD` のタグ規則（CONTRIBUTING 参照）。

## [v2026.12.03] - 2026-12-03

### 変更（内部構造・見た目の変更なし）
- CSP ハッシュを手動登録からビルド時自動計算へ切り替え（BaseLayout のプレースホルダ化、`tools/inject-csp-hashes.mjs`）。切り替え時に旧登録のドリフトを是正（陳腐化した登録1件を除去、未登録だった JSON-LD 2件を追加。集合は6件→7件、実行スクリプトの許可範囲は不変）。CI（ci.yml）に `check:csp` ゲートを有効化
- リポジトリ直下の移行前ファイル（旧 index.html / app.js / style.css / data.js と旧画像の複製、計19件・約7.7MB）を削除。削除前の状態は保管ブランチ `legacy-pre-astro-2026-12-02` に保持
- 変更管理ルールを CONTRIBUTING に明記（コード変更はブランチ＋PR＋CI必須、コンテンツ更新は検証全通過を条件に直プッシュ可）
- 収益化・広告掲載の禁止を PERMISSION_MEMO（条件・制約）と CONTRIBUTING（禁止事項）に明記

### パフォーマンス・保守（見た目の変更なし）
- 独自ドメイン（megaurtr-fan.com）有効化と公開 URL の差し替え（サイト側は本日実施済み）。追随修正として、監視ワークフロー（uptime）の対象 URL を新ドメインへ更新（旧 URL は 301 を返すため監視が失敗していた）、README / SECURITY / TECH_SPEC の公開 URL とドメイン記述を現行状態へ更新、リポジトリの Website 欄を新ドメインへ変更
- 画像の適正化: costume1 を表示上限に合わせて 1200×2207 へ縮小、iriam-icon を 144×144 へ縮小、icon-header と衣装サムネイル（×3）を縮小、picks-thumb-1 を WebP 化。画像合計で約106KB削減（画質・表示は不変）
- 依存更新: Astro 7.4.13 → 7.4.14、Playwright 1.65.1 → 1.65.2、GSAP 3.12.5 → 3.15.1（SRI ハッシュを再計算）
- 未使用の preconnect（www.youtube.com）を削除
- テストの競合を修正（state.spec の衣装切り替えテストに読み込み完了待ちを追加。モバイル WebKit で初回クリックが取りこぼされる場合があった）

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

### 修正
- 動画フォールバックの誤判定を修正: 到達可否の判定先を YouTube の `/generate_204` への no-cors fetch に変更（従来の favicon プローブは Safari の ICO デコード不可と、ブラウザが `/favicon.ico` への fetch を落とす仕様のため誤判定していた）。CSP の connect-src に www.youtube.com を追加
- ローダーからヒーロー表示への遷移時のカクつきを軽減: ヒーローの常時アニメーションを導入演出の完了後に開始し、立ち絵のフィルタ結果をレイヤーにキャッシュ

### 文言（表現の明確化のみ・2件）
- X 埋め込みフォールバック: 「埋め込み表示を読み込めない場合は、」→「ポストの埋め込みを読み込めませんでした。」
- 動画フォールバック: 「動画を読み込めませんでした。YouTubeで見る →」→「動画を読み込めませんでした。お手数ですが、YouTubeで見る →からご覧ください。」

### 日付
- 最終更新日・JSON-LD dateModified・sitemap lastmod を 2026-12-02 に繰り上げ
