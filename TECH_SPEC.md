# 技術仕様書（TECH_SPEC）

メガ・ウルトラギガ非公式ファンサイト（https://unofficial-site.github.io/mega-urutora-giga/）の開発者向け技術仕様です。閲覧者向けの運営方針（権利処理・表記ルール・責任の所在・プライバシー）は、サイト内の GUIDELINE「サイトの運営方針を詳しく見る」に記載しています。

最終更新：2026年12月1日（Astro 構成への移行に伴い全面改訂）

## 0. 技術構成（ARCHITECTURE）

- 静的サイトジェネレータ **Astro** で構築し、`npm run build` で `dist/` へ静的出力する。出力合計は未圧縮 6MB 以内を維持する（移行時点の実測：約 3.71MB）。
- デプロイは GitHub Actions（`.github/workflows/deploy.yml`）→ GitHub Pages（`actions/deploy-pages` 方式）。
- 構成要素：
  - `src/layouts/BaseLayout.astro` — head（メタ情報、CSP、構造化データ、アクセス解析）、ローダー等の共通クローム、末尾スクリプト。
  - `src/components/` — セクション単位のコンポーネント（Hero / News / About / History / Video / Picks / Links / Faq / Guideline / Footer / 各アーカイブ / 同意バナー）。
  - `src/data/history.json` / `categories.json` — 年表データ。ビルド時に `/data.js`（`window.HISTORY_ITEMS` / `window.CATEGORIES`）として配信し、クライアント側モジュールの契約を従来と同一に保つ。
  - `src/scripts/modules/` — 機能別モジュール（旧 `app.js` の IIFE を単位として分割）。`src/scripts/main.js` が従来と同じ順序で読み込む。
  - `src/styles/global.css` — 全体スタイル（従来の style.css を継承）。
  - `public/` — sitemap.xml、robots.txt、`.well-known/security.txt`、`.nojekyll`、画像ファイル。
- 画像ファイル（`S25.webp` など）は `public/` に配置する。配置場所の違いによる読み込み失敗に備え、代替パスへ自動で切り替えるフォールバック処理（altPath）を入れている。

## 1. セキュリティ（SECURITY）

### Content Security Policy（CSP）

- CSP を設定し、読み込み可能なスクリプト・スタイル・画像・接続先を種類ごとに最小限の許可リストで制限している。
- `script-src` に `'unsafe-inline'` は使用していない。スクリプトは外部ファイル化し、配信元を限定している。
- ページ内に残る最小限のインラインスクリプト（画像パスのフォールバック処理、同意ブートストラップ、アクセス解析の初期設定、ローダーの監視処理、および構造化データ JSON-LD）については、内容の SHA-256 ハッシュを許可リストに登録する方式を採っている。**インラインスクリプトを変更した場合は、ビルド成果物からハッシュを再計算し、CSP に反映すること**（CONTRIBUTING.md 参照）。
- インラインのイベントハンドラ属性（`onclick` 等）は全面禁止とし、すべての処理を `addEventListener` で登録している（`script-src-attr 'none'`）。
- `style-src` の `'unsafe-inline'` は、サイト内の style 属性による指定と、X の埋め込みが動的に挿入するスタイルを許容するために残している。
- `form-action 'none'`：当サイト自体に送信フォームは設置していない。お問い合わせは外部の Google フォームへのリンクである。
- `object-src 'none'`、`base-uri 'self'` 等で埋め込み・基底 URL の乗っ取りを防いでいる。

### 配信基盤の制約

- 本サイトは GitHub Pages で配信している。GitHub Pages では任意の HTTP レスポンスヘッダーを設定できないため、CSP は meta 要素で配信している。
- この方式では HSTS や `frame-ancestors` などヘッダー専用の機能は利用できない。その制約を踏まえ、meta 要素で実現可能な範囲の対策を実装している。

### 外部ライブラリ

- アニメーションライブラリ（GSAP）は CDN（jsDelivr）から読み込む際に SRI（Subresource Integrity、SHA-384）のハッシュ照合を行い、改ざんされたファイルが実行されないようにしている。

### アクセス解析と同意管理

- Google アナリティクス（GA4、測定ID：G-DGVKXZB7SV）および Google Search Console を利用している。利用の明示とオプトアウト手段の案内は、サイト内のプライバシー記載に含めている。
- **Consent Mode v2** を導入している。初期状態（default）は analytics_storage 等をすべて `denied` とし、ページ下部の同意バナーで訪問者が「同意する」を選んだ場合のみ `granted` に更新する。選択はブラウザの localStorage（キー：`ga-consent`）に保存され、再訪時はバナーを表示せず保存済みの選択を適用する。
- GA4 のデータ保持期間は14か月に設定している（サイト内のプライバシー記載にも明記）。

### 画像の取り扱い

- 掲載画像については、右クリック・長押し・ドラッグによる保存を抑止する処理を入れている。ただし、これは簡易的な抑止であり、スクリーンショットやブラウザの開発者ツールによる取得までは防ぐことができない。この限界を理由に、公開ページ側では仕組みの説明は行わず、禁止事項（無断転載・保存・二次配布の禁止）のみを明示している。
- 画像・キャラクターの権利は 321.inc に帰属する。

## 2. アクセシビリティ仕様（ACCESSIBILITY）

- header / nav / main / footer のランドマークでページ構造を示し、見出しは h1（ページに1つ）→ h2（セクション）→ h3（小見出し）の階層順序を守っている。本文の先頭には、主要コンテンツへ移動できるスキップリンクを設置している。
- メニュー、年表アーカイブ、ガイドライン詳細ビュー、衣装の切り替えタブ、おすすめ動画の横スクロールレール、FAQ の開閉など、主要な操作はキーボードのみで完結できる。
- ダイアログ形式のビュー（年表アーカイブ・ガイドライン詳細ビュー）では、`role="dialog"` / `aria-modal` を付与し、開いた際にフォーカスをビュー内へ移し、Esc キーで閉じて元のボタンへフォーカスを戻す。
- キーボード操作時のフォーカスには、`:focus-visible` による輪郭表示を適用している。
- 本文テキストと背景のコントラストは、ライトテーマ・ダークテーマの双方で判読性を確保できる配色を基準に選定している。テーマは端末の設定（`prefers-color-scheme`）に自動で追随する。
- 端末の「視差効果を減らす」設定（`prefers-reduced-motion`）を尊重し、設定が有効な場合はスクロール演出やアニメーションを抑制する。
- 画像には内容を示す alt テキストを、アイコンのみのボタンには aria-label を付与している。年表フィルターの結果件数は aria-live で通知し、タグのコピー完了はステータス領域で知らせる。
- CI では axe-core（@axe-core/playwright）による自動チェックを行い、critical な違反が0件であることを確認している（既知の serious 1件：フッターナビの aria-label と可視テキストの不一致 `label-content-name-mismatch` は現行踏襲として記録）。

## 3. 外部ウィジェットと表示の安定性（EMBEDS & STABILITY）

- X ポストの埋め込みは、X の公式埋め込み（widgets.js）を NEWS セクションへの接近時に遅延読み込みする。読み込みに失敗した場合や、一定時間内に表示が完了しない場合は、ポスト本文と、X 上のポストへの直接リンクを案内するフォールバック表示に切り替える。
- 最新動画のプレーヤーは、16:9 のアスペクト比を保った枠内に配置し、遅延読み込み（`loading="lazy"`）する。読み込みが完了しない場合は、YouTube チャンネルへのリンクを案内する。
- おすすめ動画は、サムネイルを先に表示するファサード方式で、クリック時に初めてプレーヤーを読み込む。YouTube Data API v3 の取得に失敗した場合は、あらかじめ用意した静的なカード表示にフォールバックする。
- レイアウトシフト（CLS）を抑えるため、動画枠はアスペクト比で、X の埋め込み枠は最小の高さで表示領域を先に確保している。画像には幅と高さの属性を指定し、読み込みの前後でレイアウトがずれないようにしている。

## 4. 検証・運用（VERIFICATION & OPERATIONS）

- CI（`.github/workflows/ci.yml`）：ビルド、JSON-LD 検証（`tools/check-jsonld.mjs`）、リンクチェック（`tools/check-links.mjs`）、Playwright スモークテスト + axe-core チェック（`tests/smoke.spec.js`）を PR ごとに実行する。
- 死活監視（`.github/workflows/uptime.yml`）：6時間ごとに公開 URL を確認し、異常時は Issue を自動作成する（重複作成は抑制）。
- バックアップ：ソースは GitHub リポジトリが正。`.github/workflows/mirror.yml`（手動実行・シークレット未設定時はスキップ）に Codeberg へのミラー雛形を用意している。
- 障害対応手順は RUNBOOK.md、更新フローは CONTRIBUTING.md、権利許可の記録様式は PERMISSION_MEMO.md を参照。
- 運用フロー上の前提：デザインの検討にはプレビュー用のスペース（見本）を使い、公開する本番はこのリポジトリのファイル一式である。

## 5. 外部依存（DEPENDENCIES）

- 本サイトの表示は、GitHub Pages、Google Fonts、YouTube、X など外部サービスの可用性にも依存する。各サービスの仕様変更や障害により、一部の表示が変わる場合がある。
- YouTube Data API v3 の API キーはサイト参照元と YouTube Data API v3 のみに制限したうえでクライアント側に埋め込んでいる（制限により他サイトからの利用は 403 になることを確認済み）。この方式は運営者の決定により維持する。
