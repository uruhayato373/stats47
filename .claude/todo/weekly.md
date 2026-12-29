---
title: 今週の計画
type: weekly-plan
week: 2026-W52
date: 2026-12-19
updated: 2026-12-25
status: active
tags: []
---

# 2026-W52 今週の計画

期間: 2026-12-21（月）〜 2026-12-27（日）。12 月の第 4 週。
入力は W50 のレビュー (`data/reviews/weekly/2026-W50.md`、12-19)、12-19 時点の W51 の計画の状態、`monthly.md` (12 月の重点、12-04 更新)、`data/measurement-cycle/LATEST.md` (W50)、12-19 の `backlog:waits` の status・flow・due・approvals。
無人の定例実行で書いた。人の承認が要る選択 (本番反映・R2 の正本の上書き・search-growth 候補の採否・AdSense の配置の変更・KDP の出版・承認待ちカードの可否) は「承認待ち」とし、Must の完了条件に入れていない。
`backlog:waits -- board --weekly` と `handoff` は `REGIONAL-AD-YIELD-01` (backlog.md L118) の書式で止まり表を出さなかったので、Phase 3 の候補は 🔴 の並び・期日・前週の申し送りから選んだ。

## 週

- **ISO Week**: 2026-W52
- **期間**: 2026-12-21 〜 2026-12-27
- **Sprint**: 2026-12 の Week 4

## 前週の申し送り

W50 のレビューの「来週への申し送り」を照合した。

| 申し送り | 振り分け | W52 での扱い |
|---|---|---|
| 関連記事の施策の判定 (12-21) | `RELATED-ARTICLES-EFFECT-01` | **Must 2** ([分割]) |
| backlog 200 枚以下 | 定常 | 136 枚で目安内。今週は計画に入れない |
| Instagram の週次計測が投稿 0 件でもアカウントを記録するか確認 | `SNS-PILOT-IG-AUTH-01` | **Must 1** (12-25 観測・不具合・計測の鮮度) |
| wave-1 の判定 (2027-01-04 以降) | `MUNI-PREF-RANKING-WAVES-01` | 定常 (W52 にやる段は無い。W01 に監査を読む) |
| EXP-007 の判定の記録の確認 | `MUNI-DATA-PRODUCT-PILOT-01` / EXP-007 | Should 1 (W51 に記録が無いときだけ) |
| 類似団体のデータ一式 | `MUNI-PEER-DATASET-01` | Should 1 の ② |
| EXP-013 の判定 (12-26) | `PRODUCT-REFERRAL-OBS-01` / EXP-013 | **Must 3** |
| PV・業務文脈の施策 0 件 (7 週目) | `PV-100K-LEVERS-01` | 見送り (月次計画で W53 に判定。12-14 に「導線の施策に `[target:]` は置けない」と記録済み) |
| nav_click の導線名なし 20.9% | `NAV-CLICK-COVERAGE-01` | 見送り (重点1 の判定 Must 2 と同じ面。判定の後に扱う) |
| 期日の来た効果観測 4 件 | `KAKEI-REFLECT-EFFECT-01` ほか | Should 2 |
| AdSense 2 施策・Workers CPU の期日 12-19・文化ランキングの目印 | `ADSENSE-PLACEMENT-01` ほか | Should 3 |
| 楽天の明細が週の値に入らない | `NSM-REVENUE-INPUTS-01` | Should 4 (進行中のカード) |
| KDP・note の売上の取得の安定 | `AUTH-CREDENTIAL-REGISTER-01` | オーナー作業 |
| KPI ツリーの登録率が 12-17 の取得を入れない | `GSC-SOURCE-FRESHNESS-01` | Could 2 |
| sitemap に無い未登録ページ 10 件 | `GSC-COV-SITEMAP-20261219` | Could 3 (`[実行:sweep]`) |
| 理由別の検証の状態 | `GSC-MESSAGE-TRIAGE-01` | 定常 (12-26 の取得の後に読む) |
| search-growth の ctr-opportunity | `BLOG-CTR-TITLE-BATCH-04` | オーナー作業 (採否) |
| ci-health の data-refresh の取り消し | `SIMPLIFY-FAILING-AUTOMATION-01` | Could 1 |
| estat-ssds の測定用 clone の `.env.local` | `MAC-MINI-MIGRATION-01` | オーナー作業 (秘密の配置) |
| backlog-board・handoff が止まる | `REGIONAL-AD-YIELD-01` | 12-19 に完了 (b43469cce。`ESTAT-REGION-META-01` も同じ書式で止まっていた) |
| note-published・note-circulation・note-product-cards | `NOTE-PUBLISHED-AUDIT-01` / `NOTE-LEDGER-FOLLOWUP-01` / `KAKEI-PRODUCTION-REMAINS-01` | 見送り (チャネル領域で重点外) |
| blog-remediation の chart-axes | `CHART-TYPE-ROLLOUT-01` | 見送り (承認待ち・全型一律の是正は今週しない) |
| consistency の docs-governance | `DOCS-GOVERNANCE-GAPS-01` | 見送り (重点外) |
| ranking-integrity・internal-links・PSI・UI 検査の残 44 件 | 12-19 にカードへ記録 | ranking-integrity は `DATA-QUALITY-LOOP-01` (カテゴリの一覧の再生成を 12-19 に起動。sync-snapshots run 50429743688)、internal-links・PSI は `UI-FOLLOWUP-02` (記事 1 本の R2 上書きは承認待ち)、UI 検査は `PAGE-UI-REVIEW-COVERAGE-01` |
| #1345・#1346 の自動アラート | #1345 / #1346 | 定常 (次の週次レビューでコメントに振り分けを付ける) |
| 承認待ち 46 枚・KDP の公開 | `LOCAL-FINANCE-KDP-01` ほか | オーナー作業 |
| キットの Windows での確認 | `KNOWHOW-PRODUCT-PILOT-01` | オーナー作業 |

## 今月の重点（月次計画より）

- **重点テーマ**: 検索流入と回遊の落ち込みを切り分け、取れていないクリックを動かす (サイト) / 商品の売上の記録を戻し、期日の来る実験を判定する (商品)（→ `monthly.md`）
- **今週この重点で進めること**: 月次計画の W52 のマイルストーンは「EXP-013 の判定、本番反映をまとめて 1 回」。重点2 は EXP-013 の判定日 12-26 を Must 3 にした。重点1 は、関連記事の施策の判定日 12-21 を Must 2 にした。本番反映はオーナーの判断なので「オーナー作業」に置いた。

## 前週の振り返り (W51)

W51 は 12-20 まで続く。12-19 時点の記録から拾った (正式な判定は 12-26 の W51 のレビュー)。

| タスク | 分類 | 状態 | メモ |
|---|---|---|---|
| 県名×市区町村ランキングの wave-1 の解説 `MUNI-PREF-RANKING-WAVES-01` | Must | 完了 (前提が古かった) | 解説 10 指標は 12-08 の #1333 で入っていた (12-14 確認) |
| [分割] 関連記事の施策の判定と PV の施策の結論 `RELATED-ARTICLES-EFFECT-01` | Must | 一部 (暫定) | ② は 12-14 に `PV-100K-LEVERS-01` へ記録。① は中間観測を記録し判定期日 12-21 |
| EXP-007 の判定 `MUNI-DATA-PRODUCT-PILOT-01` | Must | 未確認 | 計画のチェックは付いていない。このレビューの入力に台帳の記録は無い |
| AI 解説の一括生成の結果と push の承認依頼 | Should | カードは閉じた | 週次メトリクス要約が「完了済みなのに計画が参照する ID」に出した |
| backlog を 200 枚以下に戻す | Should | 完了 | 12-15 に 195 枚、12-19 に 136 枚 |
| 期日の来た効果観測 4 件の材料 | Should | 未確認 | improvements.md は 4 件とも effect/pending のまま |
| 失敗が続く定期 workflow `SIMPLIFY-FAILING-AUTOMATION-01` | Could | 未確認 | 12-19 の ci-health は ❌ |
| 右レールの導線 `RANKING-RAIL-CIRCULATION-01` | Could | 未確認 | — |

**パターン分析**: Must は W45〜W48 で 2/3 以上が続いた後、W49 0/3・W50 1/3 で、直近 4 週の達成率は 67%。W50 は判定日が週の途中に来る施策を記録しないまま期日を延ばし、完了条件の数字を週末に満たせなかった。W52 の Must は 3 件とも「判定か観測を 1 つ記録する」大きさにし、判定日が週の中にあるものだけを置いた。

## 現状サマリー

数値は W50 の計測 (`data/measurement-cycle/LATEST.md`) と W50 のレビューによる。

| 指標 | 現在値 | 比較・目標 |
|---|---:|---|
| GSC clicks (確定 7 日 12-04〜12-10) | 3,125 | 前 7 日比 -3.0%、平均順位 7.62 → 8.59 |
| ★ 検索クリック (GSC rolling28d) | 13,228 | 4 週前 (W46) 19,931、W52 目標 20,000 |
| ★ ページビュー (GA4 Japan 28 日) | 46,155 | W46 60,944、W52 目標 79,000 |
| ★ サイト内回遊率 (ブログ→ランキング) | 8.1% | 比較 7.3% |
| ★ 業務文脈の着地セッション | 3,305 | W46 5,872 |
| ★ 有料購入 | note ¥0・0 件 | KDP は見積りで合計に含めない |
| 週次収益 (NSM) | 判定不能 (判定できた分 ¥1,101・AdSense) | 楽天の週の値が 12-02 のまま。仮の目標 週 ¥1,500〜1,600 |
| 計測の鮮度 | 9/11 (degraded) | W49 7/11。affiliate・sns |
| データ品質ゲート通過率 | 100.0% | 前回 100.0% |
| インデックス登録率 | 86.8% (12-02・stale) | 12-17 の取得は 88.4% |
| SNS 投稿 | 判定不能 | Instagram は 0 件。リール 2 本を 12-20・12-21 へ前倒し。追加５本も承認・予約済み。12-20〜26の各19:03以降、翌朝に実公開を照合 |
| GSC運用サイクル | review-input PASS 10/10 | FAIL 0 |
| backlog | 136 枚 / 目安 200 | W51 起票 21・閉じた 88。承認待ち 46・ログイン待ち 28 |

## トレンド機会

今回は Track E (はてな・Google News・Yahoo の RSS) を取得していない (無人の定例実行で外部取得を行わない)。年末の週で、Must は判定の記録で埋まっており、時事の記事化は計画しない。

| トレンド | ソース | stats47 データ | アクション |
|---|---|---|---|
| (取得していない) | — | — | — |

## 前週からの持ち越し

- [ ] **関連記事の並び替えの施策の判定** — 元: W50 Must 2・W51 Must 2 (`RELATED-ARTICLES-EFFECT-01`) → 今週 Must 2 ([分割]。判定の記録だけに絞った)
- [ ] **EXP-007 の判定の記録** — 元: W51 Must 3 (`MUNI-DATA-PRODUCT-PILOT-01`) → 今週 Should 1 (W51 に記録があれば不要)
- [ ] **期日の来た効果観測の材料** — 元: W51 Should 3 → 今週 Should 2

## 改善ログ pending (今週着手対象)

| Tier | Metric | ID | Status | Due | Owner |
|---|---|---|---|---|---|
| 2 | gsc | OPENDATA-RANKING-EFFECT-01 | effect/pending | 2026-12-15 | claude |
| 2 | gsc | OPENDATA-NDB-EFFECT-01 | effect/pending | 2026-12-15 | claude |
| 1 | adsense | ADSENSE-PLACEMENT-01 | pending | 2026-12-19 | claude |
| 1 | adsense | ADSENSE-DESKTOP-AUTOADS-01 | pending | 2026-12-19 | owner |
| 1 | cloudflare | CF-CPU-URL-01 | pending (未デプロイ) | 2026-12-19 | claude |
| 2 | gsc-manual | KAKEI-REFLECT-EFFECT-01 | effect/pending | 2026-12-20 | claude |
| 2 | ga4 | MUNI-PRODUCT-CARD-EFFECT-01 | effect/pending | 2026-12-20 | claude |
| 2 | ga4 | RELATED-ARTICLES-EFFECT-01 | effect/pending | 2026-12-21 | claude |
| 2 | ga4 | PRODUCT-REFERRAL-OBS-01 | effect/pending | 2026-12-26 | claude |
| 2 | gsc | CULTURE-RANKINGS-EFFECT-01 | pending (`[gsc-page:]`・`[target:]` 欠落) | 2027-01-10 | claude |

- `RELATED-ARTICLES-EFFECT-01` は Must 2、`PRODUCT-REFERRAL-OBS-01` は Must 3。
- 期日 12-15〜12-20 の 4 件は Should 2、期日 12-19 の 3 件と `CULTURE-RANKINGS-EFFECT-01` の目印は Should 3 で improvement-triage に渡す。
- `ADSENSE-PLACEMENT-01` と `ADSENSE-DESKTOP-AUTOADS-01` は同じ面の施策なので、枠を外す案 (承認待ち) を入れると交絡する。

## 今週のタスク

12月23日の追加指示。年末の横断原票 `ADSENSE-YEAREND-2026-01` は12月23〜29日に集中実行し、30・31日に残件を回収する。[手順](../skills/management/growth-levers/reference/year-end.md)と `npm run -s growth:track -- sprint` で毎日開始する。試験・認証待ちの間も独立作業を進める。

### Must（絶対達成、3件）

- [ ] **Instagram の週次の計測が投稿 0 件でも記録を残し、計測の鮮度から sns が外れるかを確かめる** [S] — `SNS-PILOT-IG-AUTH-01`（12-25 観測・`[種類:不具合]`・ガードレール KPI「計測の鮮度」）。
  12-18 に認証と権限は確かめた (run 50193426927・`data/sns/metric-snapshots/2026-12-18/account.json`) が、W50 の計測の鮮度は sns が missing のまま 9/11。ガードレールの悪化なので重点より先に置く。
  ① 12-25 (金) 05:30 JST の `sns-metrics-weekly` の run と `data/sns/metric-snapshots/<取得日のUTC日付>/account.json` を照合する。12-20 の手動計測は成功 (run 50576586014)。
  ② `data/measurement-cycle/latest.json` の `operations.sns` は投稿別の観測行がなければ missing のまま。投稿 0 件でも認証と権限が有効なら取得成功として区別する。
  完了条件: run ID・snapshot の有無・sns の鮮度の状態がカードに観測として書かれている。12-20・21のリールは翌朝の公開照合と12-28・29の反応も確認する。追加５本は個別承認とリンク確認が必要。使用 agent: sns-metrics-sync。
- [x] **[分割] 関連記事の並び替えの施策を、W49〜W51 の 3 週で判定し、アクセス改善に対象URLを引き継ぐ** [S] — `RELATED-ARTICLES-EFFECT-01` / `TRAFFIC-3D-01`（重点1・KPI `site-circulation-rate`）。
  12/25 追記　判定結果と観測中のURLを `TRAFFIC-3D-01` に渡し、[12/25〜27のアクセス改善](../prompts/local/stats47-traffic-3d.md)で同じ導線を変更しない。`TRAFFIC-CITY-01` の実移動と条件変更の切り分けも照合する。
  12/26 結果: 3週のうち W51 は単独の週の値が取れず、残り2週も 2.19% と 3.06% に割れたので、判定不能で観測を終えた。対象URLは `CORE-UPDATE-RECHECK-01` に渡した。
  W50 の Must 2 は未達で、W51 で窓を W49〜W51 に直し判定期日を 12-21 にした。今週は判定の記録だけにする (PV の施策の結論は 12-14 に記録済み)。
  ① 12-21 に W51 (12-14〜12-20) の ranking→blog の遷移を `ga4-query.mjs` で取り、improvements.md の判定規則を 3 週に当てる
  ② 判定か、判定できない理由 (ガードの名前と次の期日) を improvement-triage に渡して記録してもらう。手動で判定するなら実証チェックリストの 3 点 (想定値・実測値・経過日数と取得コマンド) を満たす
  12-26 の週次レビューで `npm run growth:track` を確認し、未計測なら保留理由と次回日を残す。
  完了条件: improvement-log に 12-21 の判定か pending の理由が記録されている。導線の本番反映はしない。
- [ ] **EXP-013 (商品案内の 6 週の観測) を判定日 12-26 に判定する** [S] — `PRODUCT-REFERRAL-OBS-01` / EXP-013（重点2・KPI `paid-purchases`）。月次計画の W52 のマイルストーン。
  note の売上の取得は 12-19 に pass したが成功率 18% で、売れたかを 0 と読まない。
  ① `data/products/sales-ledger.json` と `data/authenticated/latest.json` で 12-26 時点の販売の記録と最終観測日を読む
  ② 継続・終了・延長のどれかを理由と次の期日つきで `data/business/experiments.json` (EXP-013) に記録する (`/nsm-experiment measure EXP-013`)。判定不能なら延長とし、何が戻れば判定できるかを書く
  ③ 判定の結果を improvement-triage に渡し、`PRODUCT-REFERRAL-OBS-01` を更新してもらう
  完了条件: EXP-013 の status と理由が台帳にあり、improvements の行が更新されている。新しい商品は作らない (月次計画)。

### Should（できればやる、5件）

- [ ] **EXP-007 の判定が W51 に記録されていなければ記録し、類似団体のデータ一式の扱いを決める** [S] — `MUNI-DATA-PRODUCT-PILOT-01` / `MUNI-PEER-DATASET-01`（重点2・KPI `paid-purchases`）。W51 の Must 3。`data/business/experiments.json` の EXP-007 に 12-16 以降の記録があれば何もしない。無ければ継続・終了・延長を理由と次の期日つきで記録し、`MUNI-PEER-DATASET-01` を作る・作らない・延ばすのどれかに決めてカードに書く。
- [ ] **期日 12-15〜12-20 の効果観測 4 件の判定の材料を improvement-triage に渡す** [S] — `KAKEI-REFLECT-EFFECT-01` / `OPENDATA-RANKING-EFFECT-01` / `OPENDATA-NDB-EFFECT-01` / `MUNI-PRODUCT-CARD-EFFECT-01`（重点1・2、KPI `search-clicks`・`paid-purchases`）。各施策の窓の値を `gsc-query.mjs` / `ga4-query.mjs` で取り、判定か pending の理由 (ガードの名前と次の期日) を記録してもらう。完了条件は 4 行とも期日が 12-21 以降か、判定が記録されていること。
- [ ] **期日 12-19 の 3 施策の期日の引き直しと、文化ランキングの目印を improvement-triage に渡す** [S] — `ADSENSE-PLACEMENT-01` / `ADSENSE-DESKTOP-AUTOADS-01` / `CF-CPU-URL-01` / `CULTURE-RANKINGS-EFFECT-01`。閾値エンジンは W50 も effect/pending。期日を過ぎたまま残さず、pending の理由と次の期日を書く。`CULTURE-RANKINGS-EFFECT-01` は `[gsc-page:]` を付け、`[target:]` は根拠 (過去の公開の実測) があるときだけ付ける。枠を外す案と CF の本番反映はオーナーの承認で、この項目に入れない。
- [ ] **楽天の取得の明細が週の収益に入る経路を確かめる** [S] — `NSM-REVENUE-INPUTS-01`（進行中・期日 12-19 超過・`[領域:管理]`）。12-19 の取得は pass (revenueDaily 行 9) なのに、週次メトリクス要約の楽天は 12-02 の記録のままで、週次収益が判定不能になった。どの段で明細が週の値に組まれていないかをカードに書き、直せるなら直す。期日を過ぎているので、直せなければ次の期日を引き直す。
- [x] **`REGIONAL-AD-YIELD-01` の書式を直し、`backlog:waits -- board --weekly` と `handoff` が表を出す状態に戻す** [S] — `REGIONAL-AD-YIELD-01`（`[領域:サイト]`）。12-19 に「引継ぎの書式・担当を確認: backlog.md L118」で止まり、週次計画の入力と consistency の監査 (backlog-board・backlog-checks) が落ちた。担当工程の行を todo-standards の書式に合わせ、2 つのコマンドが表を出すことを確かめる。

### Could（余力があれば、3件）

- [ ] **`data-refresh.yml` の取り消された run の入力を確かめ、起動し直すかを決める** [S] — `SIMPLIFY-FAILING-AUTOMATION-01`（不具合）。run 50276119043 (12-18) は後続の run に取り消されジョブ 0 件。入力が正しいかを確かめてから起動し直す。workflow の削除はオーナーの承認。
- [ ] **KPI ツリーのインデックス登録率が最新の送信済みビューの取得を読むようにする** [S] — `GSC-SOURCE-FRESHNESS-01`（サイト）。12-17 の取得 (88.4%) があるのに KPI ツリーは 12-02 の 86.8% を stale で出す。読む行の選び方を確かめ、直すかを書く。
- [ ] **sitemap に無い未登録ページ 10 件を sitemap へ載せるか noindex にする** [S] — `GSC-COV-SITEMAP-20261219`（サイト・`[実行:sweep]`）。検証コマンドはカードのとおり。本番反映はオーナーの判断。

### 定常

- 12-26（土）: `npm run weekly:collect` → `/weekly-review 2026-W51` → `/weekly-plan 2026-W53` を続けて行う。CI の週次計測の commit を待ってから集める。
- 12-26 の取得の後: `AUTH-CREDENTIAL-REGISTER-01` — KDP と note の売上の取得が 2 週続けて pass するかを読む。`GSC-MESSAGE-TRIAGE-01` — 理由別の検証の状態を読む。
- 次の週次レビューで、自動アラート #1345・#1346 にコメントで振り分けを付ける (`check-alert-triage.mjs`)。Phase 0b の完了カードの削除も行う。
- `MUNI-PREF-RANKING-WAVES-01` は W52 にやる段が無い。2027-01-04 以降の週の写しで監査が `expand` か `stop` を出す。
- ブログの全型一律の是正・新規生成は今週の Must にしない。

## オーナー作業

- **本番反映をまとめて 1 回** (月次計画の W52): `CF-CPU-URL-01`・`MUNI-MOVERS-IN-DEF-01` などの develop の蓄積分。develop→main の PR はオーナーの指示があるまで開かない。
- **AdSense の枠を外す案の可否** (`ADSENSE-PLACEMENT-01`)。
- **測定用 clone `/Users/mini/stats47-measurement` の `.env.local` の配置** (`MAC-MINI-MIGRATION-01`。estat-ssds の監査が R2 の認証で落ちた)。
- **KDP と note (売上) の入り直しの頻度の確認** (`AUTH-CREDENTIAL-REGISTER-01`。成功率は KDP 32%・note の売上 18%)。
- **自治体財政の本の KDP の出版の可否** (`LOCAL-FINANCE-KDP-01`。12-03 に KDP を外した決定との関係を含めて)。
- **search-growth の ctr-opportunity の採否** (`BLOG-CTR-TITLE-BATCH-04`)。
- **キットの Windows での確認** (`KNOWHOW-PRODUCT-PILOT-01`・EXP-015)。
- **承認待ちの 46 枚** (W50 のレビューの「オーナーへの確認」)。

## NSM実験

- running は EXP-013 (判定 12-26 → Must 3) と EXP-007 (判定日 12-16。W51 の記録が無ければ Should 1)。EXP-015 (キット) は proposed で、Windows での確認待ち。
- `/nsm-experiment propose` は実行していない。12 月は新しい打ち手を始めない (月次計画)。

## 批判的レビュー

> **技術的に楽しいだけでは？** Must 2 は回遊率 (★)、Must 3 は有料購入 (★) の判定で、どちらも月次計画の重点の構成タスク。Must 1 は収益に直結しないが、ガードレールの計測の鮮度の悪化と 🔴 1 番目の不具合で、DG083 の警告を解く。backlog の書式・CI・GSC の取り込みは Should と Could に下げた。Must 2・3 は施策の Metric が ga4 のため DG077 が管理領域と判定して warning を出す可能性があるが、中身は重点1・2 の構成タスクなのでそのまま置く。

> **先週と同じ失敗を繰り返していないか？** 関連記事の判定は W50・W51 と続けて Must に入り、判定日が来るたびに延びた。今週は判定日 12-21 が週の初日で、完了条件を「判定か pending の理由の記録」にして延期でも記録が残る形にした ([分割])。W51 の Must 3 (EXP-007) は記録を確かめられないので、Must に再掲せず Should に条件付きで置いた。

> **今週でなければ意味がないことは？** 関連記事の判定 (12-21)、EXP-013 の判定 (12-26)、12-25 の sns-metrics-weekly の観測 (投稿 0 件の扱いを確かめる最初の週)。期日を過ぎた 7 件の効果観測は、引き直さないと期日超過の数が膨らみ判定待ちの数え方の食い違いが続く。

## 関連ドキュメント・施策

- 前週レビュー: `data/reviews/weekly/2026-W50.md` (W51 のレビューは 12-26)
- 今月の重点: `.claude/todo/monthly.md` (12 月、12-04 更新)
- 計測サイクル: `data/measurement-cycle/latest.json` (W50)
- annual: `SNS-PILOT-IG-AUTH-01`
- backlog: `MUNI-PREF-RANKING-WAVES-01` / `NSM-REVENUE-INPUTS-01` / `REGIONAL-AD-YIELD-01` / `GSC-COV-SITEMAP-20261219` / `MAC-MINI-MIGRATION-01` / `LOCAL-FINANCE-KDP-01` / `BLOG-CTR-TITLE-BATCH-04` / `KNOWHOW-PRODUCT-PILOT-01`
- 年間計画: `MUNI-DATA-PRODUCT-PILOT-01` / `MUNI-PEER-DATASET-01` / `PV-100K-LEVERS-01` / `SIMPLIFY-FAILING-AUTOMATION-01` / `AUTH-CREDENTIAL-REGISTER-01` / `GSC-SOURCE-FRESHNESS-01` / `GSC-MESSAGE-TRIAGE-01`
- 改善施策: `RELATED-ARTICLES-EFFECT-01` / `PRODUCT-REFERRAL-OBS-01` / `OPENDATA-RANKING-EFFECT-01` / `OPENDATA-NDB-EFFECT-01` / `KAKEI-REFLECT-EFFECT-01` / `MUNI-PRODUCT-CARD-EFFECT-01` / `ADSENSE-PLACEMENT-01` / `ADSENSE-DESKTOP-AUTOADS-01` / `CF-CPU-URL-01` / `CULTURE-RANKINGS-EFFECT-01`
- 打ち手の台帳: `data/business/experiments.json` (EXP-007・EXP-013・EXP-015)

## 次週への申し送り候補

<!-- この週の review ドキュメントで追記される -->
