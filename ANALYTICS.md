# 計測設計（ANALYTICS）

GA4 のイベント計測の定義です。実装は `src/scripts/modules/18-analytics.js`。
すべてのイベントは **同意（Consent Mode v2 で analytics_storage = granted）がある場合のみ** 送信します。同意前はキューにも入れません。

## イベント定義

| イベント名 | 発火条件 | パラメータ | 対応する KPI |
|---|---|---|---|
| `outbound_click` | 外部リンク（別ドメイン）のクリック | `link_domain`（遷移先ホスト名）, `link_url`, `link_text`（最大80文字） | 公式リンクのクリック数（X / IRIAM / YouTube への送客） |
| `video_play_click` | おすすめ動画ファサードの再生ボタンのクリック（静的・API生成の両方） | `video_id`（YouTube 動画 ID） | おすすめ動画の再生開始数 |
| `consent_choice` | 同意バナーの選択 | `choice`（`granted` のみ送信可能。下記注記） | 同意率の目安 |
| `client_error` | クライアント側 JS エラー発生時（19-error-report 経由） | `error_kind`, `error_message`（100文字まで）, `error_source` | エラーの発生傾向 |

注記: `consent_choice` の `denied` は、同意がないため GA に送信できません（送信自体が計測への同意を前提とするため）。拒否数は「バナー表示数 − 同意数」では測れないため、同意率の厳密な把握には使わず、傾向把握に留めます。

## KPI との結びつき（README の振り返りサイクル）

- 月次確認（GA4）: 月間ユーザー数・セッション数、`outbound_click` の `link_domain` 内訳（x.com / web.iriam.app / youtube.com の送客バランス）
- 月次確認（Search Console）: 表示回数・クリック数・掲載順位
- `video_play_click` は RECOMMENDED の改善判断（並び・選定）に使う
- 振り返りは月初に前月分を見て、気づきを Issue に1〜2行残す（README「サイトの目的と指標」参照）
