# GSC カバレッジ是正 — 2026-W53 (2027-01-02)

> SSOT: `data/gsc/coverage-remediation/coverage-remediation-queue.json` / 正典: `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md`
> 入力観測日: 2027-01-02 / 入力週齢: 0 週

## GSC カテゴリ別総件数 (UI export)

| カテゴリ | 件数 | 扱い |
|---|---:|---|
| noindex 除外 | 55788 | 送信済みの対象は現在の指定と最終クロール日を照合 |
| 登録済み | 34281 | 概要グラフの最新値。増やす対象 |
| 検出-未登録 | 13063 | クロール待ち |
| リダイレクト | 11414 | 転送元の掲載・リンクと転送先を確認 |
| 見つからない(404) | 9982 | 現行サイトマップ・内部リンク・過去の流入を確認。代替のない廃止は404/410を維持 |
| クロール済-未登録 | 7069 | Google判断。live は observe-after-fix |
| 代替canonical | 4425 | 正常 |
| robots ブロック | 2511 | 配信資産と公開ページを分け、現行ページの遮断を確認 |
| サーバーエラー5xx | 19 | 実測で fix/解消判定 |
| duplicate-no-user-canonical | 10 |  |
| ソフト404 | 6 | live は content-check |
| robots-blocked-indexed | 6 |  |
| duplicate-google-chose-other | 3 |  |
| redirect-error | 2 |  |

## 是正キュー (本番 HTTP 実測ベース)

- 追跡 URL: **3025** / 要対応 pending: **1564**
- URL Inspection で登録を確認して done にした URL: **2** (`--sync-inspection` が日次で更新。再び未登録と観測されたら pending に戻る)

| action | 分類総数 | pending | 意味 |
|---|---:|---:|---|
| observe-after-fix | 1478 | 1476 | 404/5xx→現在200=生きてる→sitemap/内部リンク整備後 URL Inspection で観測 |
| sitemap-gap | 88 | 84 | 現在200で未登録なのに sitemap に無い→sitemap へ載せるか noindex にするかを決める |
| verify-intent | 3 | 3 | 現在も404=公開漏れ or 死亡の判別 |
| recheck | 1 | 1 | timeout=再測定 |
| none | 1455 | 0 | 意図的/解消済=放置 |

- observe-after-fix CSV: `<週>/coverage-live-observe-urls.csv` (**1476 URL**) → 修正後に url-inspection-daily.cjs で観測

## 次サイクル

1. live (`observe-after-fix`) → sitemap/内部リンク/canonical を整備 → `url-inspection-daily.cjs` で coverageState を観測 (Indexing API 送信はしない・準拠是正 2026-07-23)
2. `content-check` (soft404) → gsc-analyst で薄さ/描画確認 → 補強 or noindex → 良ければ observe-after-fix に格上げ
3. `fix-5xx` → 実バグ修正
4. 次週 GSC 再 export → `ingest` + `build` で件数の減少と done の indexed 化を経過観測
