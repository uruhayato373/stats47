# GSC カバレッジ是正 — 2026-W51 (2026-12-26)

> SSOT: `data/gsc/coverage-remediation/coverage-remediation-queue.json` / 正典: `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md`
> 入力観測日: 2026-12-17 / 入力週齢: 1 週

## GSC カテゴリ別総件数 (UI export)

| カテゴリ | 件数 | 扱い |
|---|---:|---|
| noindex 除外 | 45702 | 送信済みの対象は現在の指定と最終クロール日を照合 |
| 登録済み | 12294 | 概要グラフの最新値。増やす対象 |
| 見つからない(404) | 10278 | 現行サイトマップ・内部リンク・過去の流入を確認。代替のない廃止は404/410を維持 |
| リダイレクト | 10038 | 転送元の掲載・リンクと転送先を確認 |
| クロール済-未登録 | 5040 | Google判断。live は observe-after-fix |
| 代替canonical | 4390 | 正常 |
| robots ブロック | 2697 | 配信資産と公開ページを分け、現行ページの遮断を確認 |
| 検出-未登録 | 432 | クロール待ち |
| ソフト404 | 86 | live は content-check |
| robots-blocked-indexed | 69 |  |
| サーバーエラー5xx | 11 | 実測で fix/解消判定 |
| duplicate-no-user-canonical | 11 |  |
| duplicate-google-chose-other | 5 |  |
| redirect-error | 3 |  |

## 是正キュー (本番 HTTP 実測ベース)

- 追跡 URL: **2529** / 要対応 pending: **509**
- URL Inspection で登録を確認して done にした URL: **15** (`--sync-inspection` が日次で更新。再び未登録と観測されたら pending に戻る)

| action | 分類総数 | pending | 意味 |
|---|---:|---:|---|
| observe-after-fix | 504 | 489 | 404/5xx→現在200=生きてる→sitemap/内部リンク整備後 URL Inspection で観測 |
| sitemap-gap | 29 | 19 | 現在200で未登録なのに sitemap に無い→sitemap へ載せるか noindex にするかを決める |
| recheck | 1 | 1 | timeout=再測定 |
| none | 1995 | 0 | 意図的/解消済=放置 |

- observe-after-fix CSV: `<週>/coverage-live-observe-urls.csv` (**489 URL**) → 修正後に url-inspection-daily.cjs で観測

## 次サイクル

1. live (`observe-after-fix`) → sitemap/内部リンク/canonical を整備 → `url-inspection-daily.cjs` で coverageState を観測 (Indexing API 送信はしない・準拠是正 2026-07-23)
2. `content-check` (soft404) → gsc-analyst で薄さ/描画確認 → 補強 or noindex → 良ければ observe-after-fix に格上げ
3. `fix-5xx` → 実バグ修正
4. 次週 GSC 再 export → `ingest` + `build` で件数の減少と done の indexed 化を経過観測
