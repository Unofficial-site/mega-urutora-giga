# メガ・ウルトラギガ 非公式ファンサイト

321.inc 所属の猫系ストリーマー「メガ・ウルトラギガ」の**非公式ファンサイト**です。本人およびマネージャーの許可を得て、個人（Koqi）が運営しています。公式サイトではありません。

- 公開 URL: https://unofficial-site.github.io/mega-urutora-giga/
- 画像・キャラクターの権利: 321.inc および各権利者に帰属します（サイト制作物については © 2026 Koqi）。

## サイトの目的と指標

### 目的

1. **発見の入口になる** — メガ・ウルトラギガをまだ知らない人が、検索やリンクからたどり着いて、どんな配信者かひと目でわかる場所にする。
2. **公式へ送る** — 興味を持った人を、本人の公式アカウントと配信（X / IRIAM / YouTube）へ確実に届ける。サイト自体が終点にならない。
3. **記録を残す** — 活動の歩み（HISTORY）を正確に蓄積し、後から振り返れる形で残す。本人の目標（Live 3D化・S帯）の応援につながる土台とする。

### 追う指標（GA4 / Google Search Console で月次確認）

| 指標 | 見る場所 | 何がわかるか |
|---|---|---|
| 月間ユーザー数・セッション数 | GA4 | サイト全体の届き具合 |
| 検索の表示回数・クリック数・掲載順位 | Search Console | 「発見の入口」として機能しているか |
| 公式リンクのクリック数（X / IRIAM / YouTube） | GA4 | 公式へ送れているか（目的2の成否） |
| HISTORY・FAQ の閲覧数 | GA4 | 記録・案内が読まれているか |

### 振り返り

- 月初に前月分を確認し、気づきと次に試すことを1〜2行でこのリポジトリの Issue に残す。
- 数字そのものより「先月と比べてどうか」「目的に近づいているか」を優先する。

## 技術構成（Astro）

静的サイトジェネレータ [Astro](https://astro.new/) で構築し、GitHub Actions から GitHub Pages へデプロイします。

| パス | 役割 |
|---|---|
| `src/pages/index.astro` | トップページの組み立て |
| `src/layouts/BaseLayout.astro` | head（メタ / CSP / JSON-LD / GA）、ローダー等の共通クローム |
| `src/components/` | セクション単位のコンポーネント（Hero / News / About / History / …） |
| `src/data/history.json`, `categories.json` | 年表データとカテゴリ定義（`/data.js` として配信） |
| `src/scripts/modules/` | 機能別モジュール（旧 app.js を IIFE 単位で分割） |
| `src/styles/global.css` | 全体スタイル |
| `public/` | sitemap.xml / robots.txt / security.txt 等の静的ファイル |
| `tools/` | JSON-LD 検証・リンクチェック |
| `tests/` | Playwright スモーク + axe-core アクセシビリティ |

## 開発

前提: Node.js 24（`.nvmrc` / `package.json` の engines で固定）。

```bash
git clone <このリポジトリ>
cd mega-urutora-giga
npm ci
npm run dev        # 開発サーバー
npm run build      # dist/ へ静的出力（前段で check:data が走る）
npm run check:data # データスキーマ検証
npm run check:jsonld
npm run check:links
npx playwright install chromium webkit   # 初回のみ
npm test           # Playwright（全プロジェクト）
```

## 正本（Source of Truth）

- **正本は本リポジトリの Astro ソース** です。公開サイトはこのソースからのビルド結果です。
- PC バックアップと `legacy-live-files/` は **復旧専用** で、正本ではありません。
- 見本スペースはデザイン検討用であり、本番の内容とはずれ得ます（本番が先行します）。
- 旧構成のファイル（移行前の index.html 等）は 2026-12-03 にリポジトリから削除済みです。復旧用の控えは、保管ブランチ `legacy-pre-astro-2026-12-02` と PC バックアップに保持しています。

## 役割分担

| 領域 | 最終判断者 | 備考 |
|---|---|---|
| コード / 技術 | 運営者（Koqi） | レビュー・リリース判断も運営者 |
| コンテンツ（年表・文面） | 運営者（Koqi） | 事実は公式の出典で確認する |
| 権利・連絡 | 運営者（Koqi） | 権利関係の先方は本人・マネージャー。判断が必要な事項は先方へエスカレーション |
| 障害対応 | 運営者（Koqi） | 手順は RUNBOOK |
| 基盤 | 外部サービス | GitHub（Pages/Actions）、Google（GA/GSC/フォーム/YouTube API） |

問い合わせ対応の方針（一次対応の目安・トリアージ）は RUNBOOK 第14章、権利関係の窓口は GUIDELINE「権利者の方へ」と本表で一貫させています。

## プロジェクトマップ

| パス | 役割 |
|---|---|
| `src/pages/` | ページ組み立てと `/data.js` エンドポイント |
| `src/layouts/` | 共通クローム（head / CSP / JSON-LD / ローダー） |
| `src/components/` | セクション単位のコンポーネント |
| `src/data/` | 年表・カテゴリのデータと型定義（`types.ts`） |
| `src/i18n/ja.json` | UI クローム文言（定型文言の分離先） |
| `src/scripts/modules/` | 機能別モジュール（番号順に初期化） |
| `src/styles/global.css` | 全体スタイルとデザイントークン |
| `public/` | 画像・sitemap・robots 等の静的ファイル |
| `tools/` | 検証スクリプト（data / JSON-LD / links） |
| `tests/` | Playwright（smoke / interactions / state / degraded / visual） |
| `docs/adr/` | 意思決定記録、`docs/tone-and-manner.md` | 表記ルール |
| `.github/workflows/` | deploy / ci / preview / uptime / mirror |

## つまずきやすいポイント

- **CSP ハッシュ**: ハッシュはビルド時に自動計算される（`__INLINE_SCRIPT_HASHES__` プレースホルダ＋ `tools/inject-csp-hashes.mjs`）。インラインスクリプトを変えたら `npm run check:csp` で一致を確認する。手計算は不要。
- **ワークフローは通常のコネクタ経由プッシュでは送れない**（.github/workflows は権限の都合で 403）。Web UI からのアップロードで差し替える。
- **画像は `public/` 配置**。リポジトリ直下に置いても公開されない。
- **altPath**: 画像パスはルート相対の素のファイル名で書く。旧構成との互換のため、読み込み失敗時に assets/ ⇔ ルートを付け替えるフォールバック処理が BaseLayout に入っている。消さないこと。
- **データ検証**: 年表を編集したら `npm run check:data`。label は date と対応させる（範囲表記は終了日で終わる形）。
- **同意バナー**: 計測は同意がある場合のみ（ANALYTICS.md）。プレビューで同意操作をすると、その端末では本番相当の計測が走る点に注意。

## デプロイと運用

- `main` への push で `.github/workflows/deploy.yml` がビルド→Pages へデプロイします。
  - 事前にリポジトリ設定で Pages の公開元を「GitHub Actions」に切り替えてください。
  - **画像ファイル（S25.webp 等のバイナリ）は `public/` 配下に配置してください。** Actions デプロイは `dist/` の内容だけを公開するため、リポジトリ直下に置いたファイルは公開されません。
- 障害対応は [RUNBOOK.md](RUNBOOK.md)、更新フローは [CONTRIBUTING.md](CONTRIBUTING.md)、技術仕様は [TECH_SPEC.md](TECH_SPEC.md) を参照してください。
- 死活監視（6時間ごと）と、Codeberg へのミラー雛形もワークフローに用意しています。
