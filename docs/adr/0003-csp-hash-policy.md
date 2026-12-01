# ADR-0003: CSP はハッシュ方式（script-src に 'unsafe-inline' を使わない）

- 状況: 採用
- 背景: GitHub Pages では HTTP ヘッダーを付けられず、CSP は meta 要素で配信するしかない。
- 決定: スクリプトは外部ファイル化し、残る最小限のインラインスクリプトは SHA-256 ハッシュで許可する。style-src の 'unsafe-inline' のみ、理由を明記して残す（style 属性と X 埋め込みの動的スタイルのため）。
- 理由: XSS 面を実質的に塞ぎつつ、Pages の制約内で実現可能な最大の防御とするため。
- 結果: インラインスクリプトを変更するたびにハッシュ再計算が必要（CONTRIBUTING に手順）。この制約は RUNBOOK の棚卸し対象にも入っている。
