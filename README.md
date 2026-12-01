# メガ・ウルトラギガ 非公式ファンサイト

321.inc 所属の猫系ストリーマー「メガ・ウルトラギガ」の**非公式ファンサイト**です。本人およびマネージャーの許可を得て、個人（Koqi）が運営しています。公式サイトではありません。

- 公開 URL: https://unofficial-site.github.io/mega-urutora-giga/
- 画像・キャラクターの権利: 321.inc および各権利者に帰属します（サイト制作物については © 2026 Koqi）。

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

```bash
npm ci
npm run dev        # 開発サーバー
npm run build      # dist/ へ静的出力
npm run check:jsonld
npm run check:links
npm test           # Playwright（要: npx playwright install chromium）
```

## デプロイと運用

- `main` への push で `.github/workflows/deploy.yml` がビルド→Pages へデプロイします。
  - 事前にリポジトリ設定で Pages の公開元を「GitHub Actions」に切り替えてください。
  - **画像ファイル（S25.webp 等のバイナリ）は `public/` 配下に配置してください。** Actions デプロイは `dist/` の内容だけを公開するため、リポジトリ直下に置いたファイルは公開されません。
- 障害対応は [RUNBOOK.md](RUNBOOK.md)、更新フローは [CONTRIBUTING.md](CONTRIBUTING.md)、技術仕様は [TECH_SPEC.md](TECH_SPEC.md) を参照してください。
- 死活監視（6時間ごと）と、Codeberg へのミラー雛形もワークフローに用意しています。
