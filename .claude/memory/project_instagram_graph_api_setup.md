---
name: Instagram Graph API セットアップ状態
description: stats47jp の Meta アプリ / トークンの延長と発行し直し / 認証の確かめ方 (2026-12-18 更新)
type: project
originSessionId: 21ab466f-ac29-4456-99e2-06047c2e52f5
---
2026-04-25 に Instagram Graph API による自アカウント投稿・メトリクス取得の基盤を構築した。

**Why:** 旧実装は browser-use スクレイピング頼みで脆弱だった。公式 API（Instagram Login 新フロー）に全面移行。

**How to apply:** Instagram 関連のタスクは以下の前提で設計する。

## アカウント・アプリ情報 (2026-12-18 に確認)

| 項目 | 値 |
|---|---|
| IG username | `stats47jp` (計測と投稿の両方が、この名前と一致しないと止まる) |
| Meta アプリ | stats47 (App ID `4481810975430495`)。Instagram のアプリ名は「stats47-IG」 |
| 接続の種類 | Instagram ログイン (`graph.instagram.com`)。トークンは IGAA で始まる |
| 置き場 | GitHub Secrets の `INSTAGRAM_ACCESS_TOKEN` と Variables の `INSTAGRAM_BUSINESS_ACCOUNT_ID`。値は読まない・写さない |
| API の版 | `packages/ops/src/sns/lib/instagram-api.cjs` の 1 か所 (v24.0。v21.0 は 2027-01-21 に期限切れ) |

## トークン運用

- 長期トークンは 60 日。`instagram-token-refresh.yml` が毎週水曜 03:00 JST に `ig_refresh_token` で延長し、Secret を書き換える
- 延長できるのは発行から 24 時間たち、切れる前のトークンだけ。code 190 (無効) は延長では戻らず、オーナーが Meta の開発者画面「Instagram ログインによる API 設定」→「アクセストークンを生成する」で発行し直して `gh secret set INSTAGRAM_ACCESS_TOKEN` で入れる (2026-12-18 に実施)
- 認証と権限の確認は金曜の `sns-metrics-weekly.yml`。投稿が 0 件でも `data/sns/metric-snapshots/<日付>/account.json` (フォロワー数・投稿数・投稿と計測の権限) が残る。すぐ確かめるなら `gh workflow run sns-metrics-weekly.yml`
- リールで API から取れるのは再生・リーチ・保存・共有・平均視聴時間・スキップ率。プロフィールへの移動・フォロー・リンクのタップはリールでは取れない (サイトへの流入は GA4 の UTM で読む)

## 新フローの制約（重要）

- **`business_discovery` は使えない**（旧 Facebook Login フロー専用）。他アカウント（riskmap.jp 等）の閲覧は不可。必要なら別途 Facebook Login プロダクトをアプリに追加する必要あり（約 1 時間）
- **Content Publishing API は即時投稿のみ**。予約投稿は Meta Business Suite UI か `schedule` スキルで cron 定義
- **画像/動画は公開 URL 必須**。`/push-r2` で `storage.stats47.jp` に push してから `/post-instagram`
- **投稿レート**: 規約は 25/24h (Meta の上限は `content_publishing_limit` で読む)、API レート: 200/h

## 作成済みスキル・エージェント

- エージェント: `.claude/agents/instagram-strategist.md`
- スキル: `/fetch-instagram-data`, `/post-instagram`（純 API、browser-use 不使用）
- スキル改修: `/update-sns-metrics --platform instagram` は Graph API 化済
- コンテンツ生成: `/generate-all-sns` と `/render-sns-stills` に Instagram セクション追加
- トークン更新: `.claude/scripts/instagram/refresh-token.cjs`

## 連携フロー

```
/generate-all-sns → /push-r2 → /post-instagram → /update-sns-metrics → /fetch-instagram-data
```

## 残課題

- compare / correlation / blog ドメインの Instagram 対応 (投稿は 2026-12-09 から停止中。再開の判断は限定実験の後)
