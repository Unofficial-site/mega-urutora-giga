# 素材台帳（ASSETS）

サイトで使う画像・ロゴ素材の一覧です。利用条件の前提: **使用する画像は @mega_urtr のアカウントに投稿されている写真のみ**（PERMISSION_MEMO 参照）。出典が確認できないものは「未確認」と正直に記載します。条件が変わった場合は、この台帳の「使用箇所」列から差し替え対象を特定してください。

確認日: 2026-12-03

| ファイル | 内容 | 出典 | 加工 | 使用箇所 |
|---|---|---|---|---|
| `public/costume1.webp` | 衣装1 立ち絵（1510×2777） | @mega_urtr の投稿画像（運営者確認） | 旧構成で埋め込み用に再圧縮された版をファイル化（内容は同一） | Hero メインビジュアル、About 衣装ステージ、ローダープリロード |
| `public/costume2.webp` | 衣装2 立ち絵（1000×1840） | 同上 | 同上 | About 衣装ステージ（切替）、プリフェッチ |
| `public/costume3.webp` | 衣装3 立ち絵（1000×1839） | 同上 | 同上 | About 衣装ステージ（切替）、プリフェッチ |
| `public/costume1-thumb.webp` ほか2点 | 衣装タブ用サムネイル（160×294） | 同上（各衣装の縮小版） | 縮小 | About 衣装タブ |
| `assets-archive/S25.webp` | 衣装1 立ち絵・高画質版（1510×2777） | @mega_urtr の投稿画像（運営者確認） | 2026-12-02 に同寸・品質88で再圧縮（1.77MB→255KB） | リポジトリ保管（現行ページからは未参照。2026-12-03 に public/ の外へ移動し、配信対象外とした。旧構成の正本ファイル） |
| `assets-archive/S26.webp` / `S27.webp` | 衣装2・3 立ち絵・高画質版 | 同上 | 同上（→138KB / 151KB） | 同上 |
| `public/logo.webp` | ロゴ（1000×333） | 本人のロゴ画像（運営者確認） | 埋め込み版をファイル化 | Hero ロゴ、ローダーロゴ、プリロード |
| `public/logo-footer.webp` | ロゴ（660×251） | 同上 | 同上 | フッター、メニュー |
| `assets-archive/rogo1.webp` / `rogo2.webp` | ロゴ（旧ファイル名） | 同上 | 2026-12-02 に再圧縮 | リポジトリ保管（現行ページからは未参照。2026-12-03 に public/ の外へ移動し、配信対象外とした） |
| `assets-archive/icon.webp` | フード顔アップ（1500×1500） | @mega_urtr の投稿画像（運営者確認） | なし | リポジトリ保管（現行ページからは未参照。JSON-LD Person の画像は ogp.jpg を使用。2026-12-03 に public/ の外へ移動し、配信対象外とした） |
| `public/icon-header.webp` | アイコン（240×240） | 同上（縮小版） | 埋め込み版をファイル化 | ヘッダーブランド |
| `public/apple-touch-icon.png` | Apple touch icon（180×180） | favicon 原本から書き出し | PNG 化 | BaseLayout（apple-touch-icon） |
| `public/favicon.ico` | ファビコン（16〜256 マルチサイズ） | ユーザー供給の本物アイコン | 2026-12-02 に PNG 圧縮エントリで再構築（421KB→151KB、画は同一） | 全ページ |
| `public/news.webp` | NEWS 画像（900×506） | コラボ告知用画像（運営者確認） | なし | NEWS カード（2件とも） |
| `public/newss.webp` | 画像（640×640） | 未確認（旧構成から引き継ぎ。現行 NEWS では未使用） | なし | ローダーのプリロードリスト（04-boot の IMG_LIST）のみ。画面には表示されない |
| `public/ogp.jpg` | OGP 画像（1200×630） | サイト用に用意された画像（運営者確認） | 2026-12-02 に再圧縮（220KB→112KB） | OGP / Twitter Card |
| `public/iriam-icon.jpg` | IRIAM アプリ公式アイコン（512×512） | App Store の公式アプリアイコン | 埋め込み版をファイル化 | LINK LIST の IRIAM アイコン（商標クレジットは GUIDELINE 参照） |
| `public/picks-thumb-1.webp` / `picks-thumb-2.jpg` | おすすめ動画の静的フォールバック用サムネイル（480×360） | YouTube 動画のサムネイル | なし | RECOMMENDED 静的カード（API 失敗時） |

## ルール

- 新規素材は、出典（誰の・どの投稿か）と利用可否を確認してから追加し、本台帳に行を足すこと。
- 権利未確認の素材は追加しない（CONTRIBUTING「禁止事項」参照）。
- ファイルは `public/` に置き、本文・JS へ base64 で埋め込まない（TECH_SPEC「アセット管理ルール」参照）。
