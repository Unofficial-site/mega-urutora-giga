# ADR-0001: Astro への移行

- 状況: 採用（2026-12-02 有効化）
- 背景: 分割構成（index.html / style.css / app.js / data.js）でも、保守性・型検証・CI の観点で限界があった。
- 決定: 静的サイトジェネレータ Astro に載せ替え、ビルドとデプロイを GitHub Actions で行う。
- 理由: コンポーネント分割、データの分離、ビルド時検証を仕組み化できる。出力は静的 HTML で、GitHub Pages のまま運用できる。
- 結果: URL は不変。dist 約3.71MB で移行し、Playwright / axe の検証を通過した。
