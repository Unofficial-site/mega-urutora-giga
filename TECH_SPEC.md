# 技術仕様書（TECH_SPEC）

メガ・ウルトラギガ非公式ファンサイト（https://megaurtr-fan.com/）の開発者向け技術仕様です。閲覧者向けの運営方針（権利処理・表記ルール・責任の所在・プライバシー）は、サイト内の GUIDELINE「サイトの運営方針を詳しく見る」に記載しています。

最終更新：2026年12月3日（CSP ハッシュ自動化への切り替えを反映）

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
- ページ内に残る最小限のインラインスクリプト（画像パスのフォールバック処理、同意ブートストラップ、アクセス解析の初期設定、ローダーの監視処理、および構造化データ JSON-LD）については、内容の SHA-256 ハッシュを許可リストに登録する方式を採っている。

#### CSP ハッシュの自動化（2026-12-02 切り替え完了）

手計算によるハッシュ更新は漏れると画面が壊れる属人作業のため、ビルド時自動計算に切り替えた。

- `src/layouts/BaseLayout.astro` の script-src にはプレースホルダ `__INLINE_SCRIPT_HASHES__` を置く。
- `tools/inject-csp-hashes.mjs`：ビルド後（`npm run build` の一部として自動実行）に、dist の HTML 内のインラインスクリプト（src を持たない `<script>` 全体。JSON-LD を含む）から SHA-256 を自動計算し、プレースホルダと置き換える。プレースホルダが無い場合は何もしない。
- `tools/check-csp-hashes.mjs`（`npm run check:csp`）：CSP に登録されたハッシュ集合と、成果物から再計算した集合の完全一致を検証する。不一致・プレースホルダ残りは非ゼロ終了する。CI（ci.yml）でもゲートとして実行される。
- **切り替え時に判明した旧・手動登録のドリフト（2026-12-02）**：手動登録 6 件のうち 1 件（`'sha256-Deb6…'`）は、Astro 化前の旧ビルドの JSON-LD（@graph）に対するハッシュで、現在の成果物のどのスクリプトにも一致しない陳腐化した登録だった。逆に、現在の JSON-LD 2 件（@graph ブロックと HISTORY の ItemList）は未登録だった。実行系インラインスクリプト 4 件と FAQ の JSON-LD 1 件は正しく登録されていた。切り替え後の集合は 7 件（陳腐化した 1 件が消え、未登録の JSON-LD 2 件が加わる）。実行されるスクリプトの許可範囲は変わっていない。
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

- CI（`.github/workflows/ci.yml`）：データ検証（`tools/validate-data.mjs`）、ビルド、CSP ハッシュ検証（`tools/check-csp-hashes.mjs`）、JSON-LD 検証（`tools/check-jsonld.mjs`）、リンクチェック（`tools/check-links.mjs`）、Playwright スモークテスト + axe-core チェック（`tests/smoke.spec.js`）を PR ごとに実行する。
- 死活監視（`.github/workflows/uptime.yml`）：6時間ごとに公開 URL を確認し、異常時は Issue を自動作成する（重複作成は抑制）。
- バックアップ：ソースは GitHub リポジトリが正。`.github/workflows/mirror.yml`（手動実行・シークレット未設定時はスキップ）に Codeberg へのミラー雛形を用意している。
- 障害対応手順は RUNBOOK.md、更新フローは CONTRIBUTING.md、権利許可の記録様式は PERMISSION_MEMO.md を参照。
- 運用フロー上の前提：デザインの検討にはプレビュー用のスペース（見本）を使い、公開する本番はこのリポジトリのファイル一式である。

## 5. 外部依存（DEPENDENCIES）

- 本サイトの表示は、GitHub Pages、Google Fonts、YouTube、X など外部サービスの可用性にも依存する。各サービスの仕様変更や障害により、一部の表示が変わる場合がある。
- YouTube Data API v3 の API キーはサイト参照元と YouTube Data API v3 のみに制限したうえでクライアント側に埋め込んでいる（制限により他サイトからの利用は 403 になることを確認済み）。この方式は運営者の決定により維持する。

## 6. デザイントークン（DESIGN TOKENS）

色・余白・タイポグラフィ・角丸・影・アニメーション時間は `src/styles/global.css` の `:root` で一元管理する。値はトークン化の前後で同一（見た目は不変）。

| トークン | 用途 |
|---|---|
| `--paper` `--paper-2` `--paper-3` | 背景の階調 |
| `--ink` `--ink-soft` | 本文・補助テキスト |
| `--deep` `--lav` `--lav-soft` | 基調色（バイオレット系） |
| `--pop` `--mint` `--gold` `--gold-bright` `--peach` `--stamp` | アクセント |
| `--line` `--line-strong` | 罫線 |
| `--card` `--hero-plate` `--band-bg` `--band-ink` `--night` `--lilac` `--lilac-hi` `--stream` `--stream-hi` | 面・帯・装飾 |
| `--shadow` | 汎用の影色 |
| `--shadow-hard-2/4/6/8/10/12` | ハードシャドウ（オフセット px 数） |
| `--font-base` `--leading` | フォントファミリ・行間 |
| `--radius-s` `--radius-m` `--radius-pill` `--radius-circle` | 角丸 |
| `--dur-1`〜`--dur-7`（.15s〜.55s） | アニメーション/遷移時間 |
| `--space-1`〜`--space-6`（8〜48px） | 余白スケール（新規コードの標準。既存の直書き値は段階的に移行） |
| `--paw` 系 | 肉球モチーフ（SVG データ URI。装飾専用） |

ダークテーマは `@media (prefers-color-scheme: dark)` の `:root` で色トークンのみを上書きする。

## 7. アセット管理ルール（ASSETS）

- 画像は `public/` に実ファイルを置き、相対パスで参照する。**本文・JS への base64 埋め込みは原則禁止**（素材台帳は ASSETS.md）。
- 例外: CSS 内の小さな SVG 装飾（肉球モチーフ、ノイズテクスチャ）は、外部ファイル化すると参照が煩雑になるためインライン維持を認める。
- 目安サイズ: 立ち絵等のメイン画像は表示寸法に合わせ、1ファイル 300KB 以下を目安とする。ファビコンはマルチサイズ ICO（PNG 圧縮エントリ）で 200KB 以下。
- 画像には幅・高さ属性を付け、読み込み前後でレイアウトがずれないようにする（CLS 対策）。

## 8. CLS・埋め込み総点検（2026-12-02）

- 静的 `<img>` 15点すべてに width/height 属性あり。
- 動画プレーヤーは `aspect-ratio: 16/9` の枠、X 埋め込み枠は `min-height: 360px` で領域を事前確保。
- JS 生成のファサードサムネイルは 480×360 を属性で固定。
- 埋め込み先（X ポスト / YouTube 動画）が非公開・削除された場合は、各フォールバック表示（直接リンクの案内）に倒れる設計。壊れた枠が残る場合は、埋め込み要素を隠しフォールバックのみを表示する。
- 最新動画セクションの到達可否判定は、埋め込みホスト（www.youtube.com）の /generate_204 への no-cors fetch で行う（この fetch を許可するため、CSP の connect-src に www.youtube.com を含めている）。iframe の load イベントはエラーページでも発火し、ICO 画像プローブは Safari が ICO をデコードできず誤判定するため、どちらも判定に使わない。また、パスがちょうど「/favicon.ico」の URL への fetch はブラウザ（Chrome / WebKit とも）がネットワーク層に到達する前に落とすため、プローブ先に使わない。

## 9. 外部ウィジェットの通信先と同意の整合

| 通信先 | 用途 | 同意との関係 |
|---|---|---|
| `www.googletagmanager.com` / `www.google-analytics.com` | GA4 計測 | Consent Mode v2。同意前は analytics_storage = denied |
| `www.googleapis.com` | YouTube Data API v3（おすすめ動画） | 計測ではないため同意対象外。API キーは参照元制限済み |
| `platform.x.com` / `platform.twitter.com` / `syndication.twitter.com` | X 埋め込み | 表示機能。失敗時はフォールバック |
| `www.youtube.com` | 動画プレーヤー（iframe、遅延読み込み） | 表示機能 |
| `fonts.googleapis.com` / `fonts.gstatic.com` | DotGothic16 配信 | 表示機能 |
| `cdn.jsdelivr.net` | GSAP（SRI 照合付き） | 表示機能 |
| `i.ytimg.com` | 動画サムネイル | 表示機能 |

## 10. 状態管理と履歴の設計（STATE & HISTORY）

- URL に残す状態は **セクションアンカー（#news 等）のみ**。共有 URL（アンカー付き）を開くと該当セクション位置に表示される。
- アーカイブ/詳細ビューの開閉、メニュー開閉、衣装タブの選択、HISTORY フィルターの選択は **履歴に残さない**（一時状態）。戻る/進むで破綻しないことを Playwright（tests/state.spec.js）で確認している。
- 同意バナーの選択のみ localStorage（`ga-consent`）に永続化する。クライアントエラーの記録も localStorage（`site-errors`、最大20件）。
- モジュールは IIFE で初期化し、対象 DOM へのイベント登録は初期化時に一度だけ行う（第11章の規約参照）。

## 11. イベント/非同期の規約（EVENTS）

- イベント登録は各モジュールの初期化時に一度だけ。SPA ではないため解除（removeEventListener）は原則不要だが、タイマーと IntersectionObserver は役目を終えたら必ず止める/解除する。
- 非同期取得（YouTube API 等）は「開始済みフラグ」で二重実行を防ぎ、結果の反映は現在の DOM 状態を再確認してから行う（古い結果が新しい状態を上書きしない）。
- モジュール間の連携は `window.MegaSite` / `window.MegaAnalytics` / `window.MegaErrors` の公開 API 経由に限り、他モジュールの内部状態を直接触らない。

## 12. クライアントエラーの可観測性（OBSERVABILITY）

- 実装: `src/scripts/modules/19-error-report.js`。window の error / unhandledrejection を捕捉し、種別・メッセージ・発生元・ページ・UA・時刻を記録する。
- 保持: 端末内 localStorage（`site-errors`、最大20件のリングバッファ）。**外部送信は同意がある場合のみ**、GA4 の `client_error` イベントとして送る（ANALYTICS.md）。
- 性能計測: perf / perf-bar モジュールの計測は端末内表示用。継続的な劣化検知は、CI のビルドサイズ確認（dist 合計 6MB 以内）とビジュアルリグレッションで行い、しきい値を超えたらマージしない（CONTRIBUTING のリリース基準）。

## 13. 設定・シークレット管理（CONFIG & SECRETS）

| 設定値 | 定義場所 | 公開可否 |
|---|---|---|
| GA 測定 ID（G-DGVKXZB7SV） | `src/layouts/BaseLayout.astro` の gtag 設定 | 公開前提の値 |
| YouTube Data API キー | `src/scripts/modules/07-recommended.js` | クライアント埋め込み（ウェブサイト制限＋API 制限済み。ADR-0004） |
| YouTube プレイリスト ID | 同上 | 公開情報 |
| お問い合わせフォーム URL | Footer / GUIDELINE 内リンク、SECURITY.md | 公開情報 |
| CSP ハッシュ | ビルド時に自動生成（プレースホルダは `src/layouts/BaseLayout.astro`、生成は `tools/inject-csp-hashes.mjs`） | 公開情報（計算値） |

- 環境別（本番/プレビュー）で変わる値は持たない。プレビューは本番と同じ設定でビルドし、計測への影響は同意操作をしないことで避ける（CONTRIBUTING のリリース前チェックリスト参照）。
- ローテーション手順: YouTube API キーは Google Cloud Console で新しいキーを発行 → 参照元・API 制限を設定 → コード内の値を差し替え → PR で反映 → 旧キーを削除。漏洩時は即時に旧キーを無効化し、同手順で差し替える。
- 混入防止: 秘密の値（パスワード、トークン、リカバリコード）をリポジトリ・文書・バックアップに書かない。push 前に差分を確認する。

## 14. セキュリティ境界（SECURITY BOUNDARIES）

- 入力の取り込みは行わない。お問い合わせは外部の Google フォームであり、送信中/完了/失敗のフィードバックは **提供側（Google フォーム）の仕様** に従う。当サイト側では入力値を受け取らない。
- 外部データの描画: YouTube Data API のレスポンスは `textContent` で描画し、HTML として解釈させない（07-recommended）。年表データは自リポジトリ内の JSON のみを描画する。
- 埋め込みは各プラットフォームの公式機能のみを使う。
- 外部リンクは `target="_blank"` の場合 `rel="noopener noreferrer"` を付ける（点検済み）。リンクは HTTPS に統一する。

## 15. URL 設計（URL DESIGN）

- 構成は単一ページ＋セクションアンカー。ページの URL は不変を原則とする（Astro 移行でも URL は変わらなかった）。
- アンカー ID は小文字英語のセクション名（#news / #about / #history / #video / #picks / #links / #faq / #guideline）とし、**一度公開した ID は変更しない**。
- クエリパラメータは増やさない。状態は URL に載せない（第10章）。
- 将来パスが変わる場合: GitHub Pages にはサーバー側リダイレクトがないため、旧パスに meta refresh のリダイレクト用ページを置き、一定期間維持してから廃止する。sitemap と canonical も同時に更新する。

## 16. クロール制御（CRAWL POLICY）

- 公開ページはインデックス許可（robots メタ: index, follow）。除外すべき非公開パスは存在しない。
- robots.txt: 検索クローラーは全面許可。**AI 学習用クローラー（GPTBot / ClaudeBot / CCBot / Google-Extended / Applebot-Extended / Meta-ExternalAgent / Bytespider 等）は拒否**する。これは権利元の公式ガイドラインの「AI 学習禁止」の立場と整合させるための方針。検索インデックス用途のクロールは歓迎する。
- 判断が要る点: robots.txt の拒否は紳士協定であり、技術的な遮断ではない。実効性が必要になった場合は配信基盤側の対策を別途検討する。
- 構造化データは3ブロック（@graph / FAQPage / HISTORY ItemList）を check-jsonld で検証する。

## 17. フォント配信（FONTS）

- DotGothic16 は Google Fonts から `display=swap` で読み込む（FOIT を避け、代替フォントで先に表示する）。
- フォールバックは `"Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif`（`--font-base`）。
- preconnect（fonts.googleapis.com / fonts.gstatic.com）を張り、初期表示を早める。フォント自体の preload は行わない（日本語フォントは unicode-range で分割配信され、preload の効果が限定的なため）。
- 禁則・折り返し: 見出し・長文は既存の `line-break` 既定とブラウザの禁則処理に委ね、現行表示で不自然な改行は確認されていない。変更時は実機で見出しの折り返しを確認する。

## 18. インフラ制約とコスト上限（INFRA & COST）

- GitHub Pages: 配信は静的ファイルのみ。キャッシュは Pages 側の既定（短めの max-age）に従い、制御できない。ファイル名にハッシュが付く Astro のアセット（`_astro/`）は差し替えで自然にキャッシュが切れる。HTML の強いキャッシュは効かない前提で設計する。
- mirror（Codeberg）は **ソースの保管専用** で、配信は行わない。役割分担: 本番配信 = GitHub Pages、検証 = GitHub Actions、保管 = リポジトリ＋ミラー＋PC バックアップ。
- 無料枠の前提と見直し基準:

| リソース | 現在の前提 | 見直し基準 |
|---|---|---|
| GitHub Pages 帯域 | 無料枠（月間帯域の目安内） | 帯域警告が出たら画像のさらなる軽量化/CDN 検討 |
| GitHub Actions 実行分数 | CI/デプロイ/監視で月数百分の見込み | 実行分数の上限警告が出たら、CI のパス条件（docs のみの変更でテストを省略する等）を導入する |
| YouTube Data API クォータ | 既定クォータ内で1日数回程度の取得（クライアント側取得のため訪問者数に比例） | クォータ超過が常態化したら取得方式を再検討する（ADR-0004 の再検討条件） |
| 独自ドメイン | 有効化済み（2026-12-03、XServerドメイン）。https://megaurtr-fan.com/ で配信中 | 失効・証明書異常が出たら第19章の切り戻し手順 |

## 19. ドメイン・DNS・証明書（DOMAIN）

- 現行: `megaurtr-fan.com`（2026-12-03 に XServerドメインで取得し、同日有効化）。証明書は GitHub Pages が自動発行・自動更新する。確認観点: 公開 URL が HTTPS で警告なく開けること（月次巡回で確認）。旧 URL（https://unofficial-site.github.io/mega-urutora-giga/）は GitHub Pages の仕様で新ドメインへ 301 リダイレクトされる。
- 独自ドメイン（megaurtr-fan.com）の管理方針:
  - DNS は XServerドメインで管理（apex は A レコード ×4: 185.199.108.153 / 185.199.109.153 / 185.199.110.153 / 185.199.111.153、www は CNAME → unofficial-site.github.io、ネームサーバーは ns1〜3.xdomain.ne.jp）。設定済み（2026-12-03）。
  - Enforce HTTPS は有効化済み。メールは iCloud+ カスタムドメイン（MX/SPF/DKIM/所有確認 TXT を同 DNS に設定済み、アドレスは info@megaurtr-fan.com）。
  - 切り戻し: DNS を github.io 側に戻し、リポジトリのカスタムドメイン設定を外す。旧 URL（github.io）は自動で新ドメインへリダイレクトされる（逆も同様の考え方）。
  - ドメインの更新期限（2027-12-03、支払期限 2027-11-03）は、失効の1か月前に確認する運用とし、月次レポートの棚卸し項目に入れる。
  - YouTube API キーのウェブサイト制限に新ドメイン（https://megaurtr-fan.com）を追加する（追加しないと RECOMMENDED がフォールバック表示になる）。

## 20. 規約確認チェックリスト（PLATFORM TERMS）

事実確認できない規約内容は書かず、確認観点のみを列挙する。最終確認日: 2026-12-02。追従方法: 四半期に一度、または各サービスの仕様変更通知があった時点で、運営者が下記の観点で再確認する。

| サービス | 確認観点 |
|---|---|
| GitHub Pages | 静的サイトの範囲、帯域・サイズの上限、Actions 連携の可否 |
| YouTube API / 埋め込み | API キーの制限設定、埋め込みプレーヤーの利用条件、サムネイル利用の範囲 |
| X 埋め込み | 公式埋め込み機能の利用条件、表示要件 |
| Google Fonts | フォント（DotGothic16）のライセンス（SIL Open Font License 1.1）と配信方法 |
| IRIAM | 公式アプリアイコンの利用範囲、リンク先 URL の形式 |
| Google アナリティクス | Consent Mode の要件、データ保持期間の設定 |

## 21. 外部依存マップと失敗時の挙動（DEPENDENCY MAP）

| 依存 | 箇所 | 失敗時の挙動 | 仕様変更リスク |
|---|---|---|---|
| GSAP（jsDelivr CDN、SRI 付き） | アニメーション全般 | GSAP がなくても本文は表示される（演出のみ停止）。tests/degraded で確認 | CDN の配信停止・版数変更 |
| X widgets.js | NEWS のポスト埋め込み | 12秒相当で未描画ならフォールバック表示（直接リンク） | 埋め込み仕様・ドメイン変更 |
| YouTube iframe | VIDEO（最新動画） | 12秒で未読込ならフォールバック表示（チャンネルへのリンク） | 埋め込み仕様変更 |
| YouTube Data API | RECOMMENDED | 静的カード（2件）にフォールバック | クォータ・API 仕様変更 |
| Google Fonts | 全体の書体 | フォールバックフォントで表示（第17章） | 配信停止 |
| GA4 | 計測 | 計測のみ停止。表示・操作に影響なし | Consent Mode の要件変更 |
| GitHub Pages / Actions | 配信・CI | 配信停止時はミラー＋PC バックアップから復旧（RUNBOOK） | 無料枠・仕様変更 |

縮退運転の確認は tests/degraded.spec.js（外部ホスト全断）で自動化している。

## 22. 検証マトリクス（COMPATIBILITY）

| 環境 | 確認項目 | 方法 |
|---|---|---|
| Chromium デスクトップ | 全機能・ビジュアルリグレッション・axe | Playwright（chromium-desktop） |
| モバイル Safari 相当（WebKit / iPhone 13） | 表示・主要操作・ローダー完了 | Playwright（mobile-webkit、CI で実行） |
| モバイル Chrome 相当（Pixel 7） | 表示・主要操作 | Playwright（mobile-chromium） |
| 実機（運営者の iPhone） | 体感速度・120Hz でのアニメーション・タグコピー | 月次巡回（RUNBOOK） |

環境依存機能のフォールバック: backdrop-filter は -webkit- 接頭辞を併記済み。aspect-ratio / :focus-visible は未対応環境でも内容が読める設計（枠が確保できない場合は縦に伸びるだけ）。

## 23. タイムゾーン・表記標準（TIMEZONE）

- サイト内の日付は **JST 前提・「YYYY.MM.DD」形式**（docs/tone-and-manner.md）。
- CI・監視（GitHub Actions、uptime の Issue 作成時刻など）は **UTC で記録** される。JST へは +9時間で読み替える（例: Issue の 15:00 UTC = 翌 00:00 JST）。
- JSON-LD の dateModified は +09:00 オフセット付きで記載する。

## 24. 拡張性: i18n の境界とモジュールの疎結合（EXTENSIBILITY）

- UI クローム文言（ナビ、ボタン、バナー文言等の定型文）は `src/i18n/ja.json` に分離した。多言語化する場合は、このファイルの翻訳と `<html lang>` の切り替えが境界になる。
- 本文コンテンツ（NEWS 本文、FAQ、GUIDELINE、年表データ）は翻訳単位が大きく、更新フローも異なるため、今回の分離対象外とした。本文の多言語化を行う場合は、コンテンツ側のデータ設計から別途検討する。
- 新規モジュールのルール: `src/scripts/modules/` に番号付きで追加し、`main.js` の import 順に組み込む。初期化は IIFE で自己完結させ、他モジュールへの副作用は公開 API（第11章）経由のみとする。初期表示に不要な処理は動的 import で遅延させる。

## 25. 非スコープ（NON-SCOPE）

やらないこと・禁止事項は CONTRIBUTING の「非スコープ・禁止事項」章に集約する（proxy グループを作らない、API ローダーを静的化しない、本番の直編集をしない等）。

## 26. コンテンツライフサイクル（LIFECYCLE）

- 期間限定情報（コラボ・イベント告知）は、終了後に NEWS から外すか、終了したことが分かる表記のまま残す。判断は運営者が行う。
- 終了した企画のリンクは、月次巡回でリンク切れを確認し（`npm run check:links` は内部リンクのみ。外部リンクは目視＋ uptime の巡回で確認）、リンク先が消えている場合はリンクを外すか履歴として注記する。
- HISTORY は活動の記録として **削除せず残す**（訂正は出典確認のうえで行う）。
- データの廃止は、削除ではなく「掲載終了」の扱いを原則とし、経緯を CHANGELOG に残す。

## 27. SEO / 情報設計（SEO & IA）

- メタ: title / description はページ（単一ページ構成）で重複なし。canonical は正規 URL に統一し、OGP（og:title / og:description / og:image）と Twitter Card を同一内容で揃えている。og:image は 1200×630 の ogp.jpg で、メタの寸法指定と実ファイルが一致することを確認済み（2026-12-02）。
- 構造化データ: @graph（WebSite / WebPage / Person / Organization / BreadcrumbList）、FAQPage、HISTORY の ItemList の3ブロック。いずれも実在する内容のみを記述し、check-jsonld で検証する。
- 内部リンク / 導線: 全セクションはヘッダー（メニュー）とフッターから到達可能。公式リンク（X / IRIAM / YouTube）は LINK LIST に集約しつつ、NEWS・VIDEO・RECOMMENDED の各セクション内にも文脈リンクを置き、最短で公式へ届く構成にしている。
- クロール効率: sitemap.xml は正規 URL 1件（単一ページ構成のため）＋ lastmod を更新日に合わせて繰り上げる。robots.txt の方針は第16章。
- 表示速度（CWV）: 初期ロードの削減は第7章のアセットルールと ADR-0006 の通り。LCP 対象（ヒーローのロゴと立ち絵）は preload し、初期転送量の実測をリリース時に記録する。
- 誤認防止: 「非公式」の明示が title / OGP / フッター / GUIDELINE の全経路で保たれていることを、リリース前に dist から機械確認する（確認項目: タイトルの表記、og:site_name、フッターの権利表記とフォームリンク、GUIDELINE「権利者の方へ」の存在）。

## 付記: イベント棚卸し結果（2026-12-02）

全19モジュールのイベント登録・タイマー・Observer を棚卸しした結果、二重登録、解除漏れ、古い非同期結果が新しい状態を上書きする経路は見つからなかった。タイマーは全て自己終了または clear され、IntersectionObserver は用途後に disconnect されている。ローダーのスクロールロックは解除時に removeEventListener で対に外している。
