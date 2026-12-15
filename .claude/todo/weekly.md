---
title: 今週の計画
type: weekly-plan
week: 2026-W51
date: 2026-12-12
updated: 2026-12-12
status: active
tags: []
---

# 2026-W51 今週の計画

期間: 2026-12-14（月）〜 2026-12-20（日）。12 月の第 3 週。
入力は W49 のレビュー (`data/reviews/weekly/2026-W49.md`、12-12)、12-12 時点の W50 の計画の状態、`monthly.md` (12 月の重点、12-04 更新)、`data/measurement-cycle/LATEST.md` (W49)、`npm run backlog:waits -- due --week 2026-W51`。
無人の定例実行で書いた。人の承認が要る選択 (本番反映・R2 の正本の上書き・search-growth と CTR 候補の採否・AdSense の配置の変更・AI 解説の送り箱の push) は「承認待ち」とし、Must の完了条件に入れていない。
W50 は 12-13 まで続くので、W50 の状態は 12-12 時点の暫定で、正式な判定は 12-19 の W50 のレビューで行う。

## 週

- **ISO Week**: 2026-W51
- **期間**: 2026-12-14 〜 2026-12-20
- **Sprint**: 2026-12 の Week 3

## 前週の申し送り

W49 のレビューの「来週への申し送り」40 件を照合した。

| 申し送り | 振り分け | W51 での扱い |
|---|---|---|
| backlog 226 枚・Phase 0b の完了カードの削除 | `BACKLOG-GROWTH-WATCH-01` | Should 2 |
| search-growth 側の inspection の取り込み・#1327 | `GSC-SOURCE-FRESHNESS-01` | 定常 (12-19 の取得の後に読む) |
| 家計調査の制作の残り | `KAKEI-PRODUCTION-REMAINS-01` | 見送り (12 月の月次計画で今月は見送り) |
| 🔴 1 番目 県名×市区町村ランキングの wave-1 の解説 | `MUNI-PREF-RANKING-WAVES-01` | **Must 1** |
| 🔴 2 番目 AI 解説の送り箱の push・`GEMINI_API_KEY` | `AI-CONTENT-MISSING-01` | Should 1 (push はオーナーの承認) |
| 関連記事の並び替えの判定 (期日 12-08 超過) | `RELATED-ARTICLES-EFFECT-01` | **Must 2** ([分割]) |
| `site-pageviews`・`work-context-sessions` の施策 0 件 (6 週目) | `PV-100K-LEVERS-01` | **Must 2** の ② |
| PC のランキングの右レールの導線 (期日 12-14) | `RANKING-RAIL-CIRCULATION-01` | Could 2 |
| EXP-007 の判定 (12-16)・製造品出荷額の商品 | `MUNI-DATA-PRODUCT-PILOT-01` / EXP-007 | **Must 3** |
| EXP-013 の判定 (12-26) | EXP-013 | 定常 (W52) |
| AdSense の枠を外す案 (12-19) | `ADSENSE-PLACEMENT-01` | オーナー作業 (配置の変更は承認待ち) |
| パソコンの自動広告の判定 (12-19) | `ADSENSE-DESKTOP-AUTOADS-01` | 定常 (閾値エンジン。`[target:]` が無いので pending の見込み) |
| Workers CPU の施策 (12-19・未デプロイ) | `CF-CPU-URL-01` | オーナー作業 (本番反映の判断) |
| 家計調査の反映の観測 (12-20)・オープンデータの観測 (12-15) | `KAKEI-REFLECT-EFFECT-01` / `OPENDATA-RANKING-EFFECT-01` | Should 3 |
| A8・note の入り直し | `AUTH-CREDENTIAL-REGISTER-01` | オーナー作業 |
| GSC 専用プロファイルの入り直しと 12-19 の検証 | `GOOGLE-ADMIN-PROFILE-WIPE-01` | オーナー作業 → 定常 (12-19 の取得で確かめる) |
| ci-health の cron 異常 2・#1326 | `SIMPLIFY-FAILING-AUTOMATION-01` | Could 1 |
| note-circulation の R2 認証 | `NOTE-LEDGER-FOLLOWUP-01` | 見送り (チャネル領域で重点外。`[実行:別環境]`) |
| note-published の取得失敗 224 本 | `NOTE-PUBLISHED-AUDIT-01` | 見送り (チャネル領域で重点外。note の入り直しの後に再観測) |
| note-product-cards の未適用 | `KAKEI-PRODUCTION-REMAINS-01` | 見送り (同上) |
| chart-axes の検査落ち・#1295 | `CHART-TYPE-ROLLOUT-01` | 見送り (全型一律の是正は今週しない) |
| docs-governance の warn 17 | `DOCS-GOVERNANCE-GAPS-01` | 見送り (重点外) |
| ranking-integrity の所属漏れ 30 件 | 見送り | 受け皿のカードが無い (起票待ち)。起票されたら Should 候補 (サイト領域の不具合) |
| internal-links の壊れリンク 4 件 | 見送り | 受け皿のカードが無い (起票待ち) |
| ASP の巡回の失敗 | 見送り | アフィリエイトは停止中。weekly:collect から外す件は起票待ち |
| Cloudflare の Googlebot の集計の権限不足 | 見送り | 起票待ち |
| ブログの題名・説明文 5 本の承認 | `BLOG-CTR-TITLE-BATCH-04` | オーナー作業 |
| #1316 (e-Stat→R2 更新) | #1316 | 見送り (この週の枠に入らない。振り分けの確認は 12-19 のレビュー) |
| ページ UI の 102 枚の読み残し | `PAGE-UI-REVIEW-COVERAGE-01` | 見送り (重点外) |
| 合計特殊出生率の単位の本番確認 | `UI-FOLLOWUP-02` | 見送り (本番反映の後に確かめる) |
| キットの Windows での確認 | `KNOWHOW-PRODUCT-PILOT-01` | オーナー作業 |
| MacBook の旧予定タスクの停止の確認 | `MAC-MINI-MIGRATION-01` | 定常 (12-19 の取得で二重実行が無いかを読む) |
| SNS の指標が無い | 見送り | SNS は後回し |

## 今月の重点（月次計画より）

- **重点テーマ**: 検索流入と回遊の落ち込みを切り分け、取れていないクリックを動かす (サイト) / 商品の売上の記録を戻し、期日の来る実験を判定する (商品)（→ `monthly.md`）
- **今週この重点で進めること**: 月次計画の W51 のマイルストーンは「回遊の導線、EXP-007 の判定、家計調査の効果観測」。重点1 は、W49 のレビューで検索クリック・ページビュー・業務文脈の着地が 4 週前より下がり、施策 0 件が 6 週続いたので、Must 1 (🔴 1 番目の解説で市区町村ランキングの検索の受け皿を作る) と Must 2 (回遊の施策の判定と、PV を動かす施策を置けるかの結論) に置いた。重点2 は EXP-007 の判定日 12-16 が来るので Must 3 にした。家計調査の効果観測は Should 3。

## 前週の振り返り (W50)

W50 は 12-13 まで続く。12-12 時点の記録から拾った (正式な判定は 12-19 の W50 のレビュー)。

| タスク | 分類 | 状態 | メモ |
|---|---|---|---|
| [分割] URL Inspection の段の失敗を直す `GSC-SOURCE-FRESHNESS-01` | Must | 完了 (暫定) | `dc81d59a6` で 12-10 の結果が入り、`url-inspection-freshness` は PASS。search-growth 側の inspection は 11-21 のまま |
| 関連記事の施策の判定と回遊率の低下の切り分け `RELATED-ARTICLES-EFFECT-01` | Must | 一部 (暫定) | ② の切り分けは 12-06 に `NAV-CLICK-COVERAGE-01` へ記録済み。① の判定 (12-08) は improvements.md で effect/pending のまま、③ の結論は記録を確かめていない |
| 期日超過 55 枚の処置と 200 枚以下 `BACKLOG-GROWTH-WATCH-01` | Must | 一部 (暫定) | チェックは付いているが、12-12 の `backlog:waits -- flow` は総枚数 226 で完了条件 (200 以下) を満たさない。期日を過ぎて残るカードは 48 枚 (12-14 より前の期日) |
| AI 解説の値のずれの残り | Should | 完了 | 12-06 にカードを閉じた |
| GSC 画面の `auth_required` の原因 `GOOGLE-ADMIN-PROFILE-WIPE-01` | Should | 一部 | 起動の直しは入ったが、12-12 の取得も `auth_required`。入り直しの後の 12-19 で確かめる |
| データ品質ゲートの悪化の切り分け `DATA-QUALITY-LOOP-01` | Should | 完了 | 検査側の誤検知を直し、W49 の通過率は 100.0% (2,655/2,655) |
| 検索クリックの低下の調査を締める | Could | 完了 | 12-06 に `SEARCH-IMPRESSIONS-STEP-1112-01` へ寄せて 1 枚にした |
| `BLOG-WAVE-2026-11-16-manual` の想定効果値 `CONTENT-FOLLOWUP-01` | Could | 完了 | オーナー判断で判定不能のまま終了 |

**パターン分析**: Must は W45〜W48 で 2/3 以上が 4 週続いた後、W49 で 0/3 (一部 1・未達 1・見送り 1) に落ち、W50 も 12-12 時点で 1/3 の見込み。W49 は週の途中の月次計画とオーナー決定 (12-03・12-04) が Must を変え、W50 は完了条件の数字 (総枚数) を週末に満たせなかった。W51 の Must は、月次計画が確定した後に書き、完了条件を「書いて develop に入れる」「記録する」までの 1 週の大きさに切った。

## 現状サマリー

数値は W49 の計測 (`data/measurement-cycle/LATEST.md`) と W49 のレビューによる。

| 指標 | 現在値 | 比較・目標 |
|---|---:|---|
| GSC clicks (確定 7 日 11-27〜12-03) | 3,222 | 前 7 日比 -7.4% |
| ★ 検索クリック (GSC rolling28d) | 15,344 | 4 週前 (W45) 18,592、W52 目標 20,000 |
| ★ ページビュー (GA4 Japan 28 日) | 51,947 | W45 56,533、W52 目標 79,000 |
| ★ サイト内回遊率 (ブログ→ランキング) | 7.3% | 比較 7.2% |
| ★ 業務文脈の着地セッション | 4,052 | W45 4,717 |
| ★ 有料購入 | 判定不能 | note の締め額が読めない・KDP は見積り |
| 週次収益 (NSM) | 判定できた分 ¥1,197 (AdSense のみ) | A8・note は判定不能。仮の目標 週 ¥1,500〜1,600 |
| 計測の鮮度 | 7/11 (degraded) | 前週 10/11。a8・gsc が `auth_required` |
| データ品質ゲート通過率 | 100.0% | 前回 87.4% から回復 |
| インデックス登録率 | 86.8% (12-02 取得) | 前回 84.6% |
| 公開記事数 | not-measured | — |
| SNS 投稿 | 記録なし | SNS は後回し |
| GSC運用サイクル | review-input FAIL 2 (`search-growth-sources`・`submitted-view-freshness`) | FAIL 0 |
| backlog | 226 枚 / 目安 200 | 期日超過 48 枚・W51 期日 24 枚 |

## トレンド機会

今回は Track E (はてな・Google News・Yahoo の RSS) を取得していない (無人の定例実行で外部取得を行わない)。今週の Must は判定と解説の制作で埋まっており、時事の記事化は計画しない。

| トレンド | ソース | stats47 データ | アクション |
|---|---|---|---|
| (取得していない) | — | — | — |

## 前週からの持ち越し

- [ ] **関連記事の並び替えの施策の判定と PV の施策の結論** — 元: W50 Must 2 (`RELATED-ARTICLES-EFFECT-01`) → 今週 Must 2 ([分割])
- [ ] **backlog を目安 200 枚以下に戻す** — 元: W50 Must 3 (`BACKLOG-GROWTH-WATCH-01`) → 今週 Should 2
- [ ] **GSC 専用プロファイルの検証** — 元: W50 Should 2 (`GOOGLE-ADMIN-PROFILE-WIPE-01`) → オーナー作業 (入り直し) と定常 (12-19 の取得)

## 改善ログ pending (今週着手対象)

| Tier | Metric | ID | Status | Due | Owner |
|---|---|---|---|---|---|
| 2 | ga4 | RELATED-ARTICLES-EFFECT-01 | effect/pending | 2026-12-08 | claude |
| 2 | gsc | OPENDATA-RANKING-EFFECT-01 | effect/pending | 2026-12-15 | claude |
| 2 | gsc | OPENDATA-NDB-EFFECT-01 | effect/pending | 2026-12-15 | claude |
| 1 | adsense | ADSENSE-PLACEMENT-01 | pending | 2026-12-19 | claude |
| 1 | adsense | ADSENSE-DESKTOP-AUTOADS-01 | pending | 2026-12-19 | owner |
| 1 | cloudflare | CF-CPU-URL-01 | pending (未デプロイ) | 2026-12-19 | claude |
| 2 | gsc-manual | KAKEI-REFLECT-EFFECT-01 | effect/pending | 2026-12-20 | claude |
| 2 | ga4 | MUNI-PRODUCT-CARD-EFFECT-01 | effect/pending | 2026-12-20 | claude |

- `RELATED-ARTICLES-EFFECT-01`: 期日 12-08 を過ぎた。Must 2 の ① で判定を記録する。
- `OPENDATA-RANKING-EFFECT-01`・`OPENDATA-NDB-EFFECT-01`・`KAKEI-REFLECT-EFFECT-01`・`MUNI-PRODUCT-CARD-EFFECT-01`: Should 3 で判定の材料を improvement-triage に渡す。
- `ADSENSE-PLACEMENT-01`・`ADSENSE-DESKTOP-AUTOADS-01`: 12-19 の週次で閾値エンジンが判定する。同じ面の 2 施策なので、枠を外す案 (承認待ち) を入れると交絡する。
- `CF-CPU-URL-01`: 未デプロイ。本番反映はオーナーの判断。

## 今週のタスク

### Must（絶対達成、3件）

- [x] **県名×市区町村ランキングの wave-1 の解説を 5 指標書き、critic を通して develop に入れる** [M] — 済み (2026-12-14 確認): 対象 10 指標とも 12-08 の a89d3de5b (#1333) で解説が入り、critic MAJOR 0 で本番に出ている。`npm run muni:pref-waves` は wave-1 を released・判定待ち (2027-01-04) と出し、解説の遅れは出ない。計画の前提「解説が無い」が古かった — `MUNI-PREF-RANKING-WAVES-01`（🔴 1 番目・サイト領域・KPI `search-clicks`）。重点1。
  wave-1 (90 指標・4,230 ページ) は 12-08 に本番へ出たが、解説 10 指標が無い。カードの約束は「決定から 21 日 (12-29) を過ぎても解説が揃わなければ監査が ⚠ を出す」で、週 5 指標が目安。
  ① `npm run muni:pref-waves` で wave-1 の解説の対象 10 指標を確かめ、表示の多い順に 5 指標を選ぶ
  ② `.claude/rules/ranking-content-standards.md`「市区町村の解説」の手順で `data/municipalities/ai-content/<key>.json` を書く。別の指標を案内するときは `KNOWN_MUNICIPALITY_RANKING_KEYS` で市区町村で公開中かを確かめる
  ③ `generate-municipality-ranking.ts` で `"aiContent": "written"` を確かめ、ranking-content-critic が PASS したものを develop へ入れる。
  完了条件: 5 指標が critic PASS で develop に入り、`npm run muni:pref-waves` の解説の数に反映されている。本番反映はまとめて 1 日 1 回のオーナーの判断で、この Must の条件に入れない。使用スキル: ranking-content-author。
- [ ] **[分割] 関連記事の並び替えの施策の判定を記録し、PV と業務文脈の着地に施策を置けるかを結論づける** [S] — `RELATED-ARTICLES-EFFECT-01`（サイト領域・KPI `site-circulation-rate`）。重点1 の構成タスク (W50〜W51)。
  W50 の Must 2 が 12-12 時点で一部。① の判定日 12-08 を過ぎて effect/pending のまま、③ の記録が確かめられないので、残りの 2 つに切った。
  ① 施策の対象 (ranking→blog の遷移) を `[target:]` の窓で比べる。閾値エンジンで判定できなければ、手動で実証チェックリストの 3 点 (想定値・実測値・経過日数と取得コマンド) を満たして improvement-triage に記録を渡す。判定できない理由があれば、ガードの名前と次の期日を書く
  ② `NAV-CLICK-COVERAGE-01` の 12-06 の切り分け表を使い、`site-pageviews`・`work-context-sessions` に根拠のある `[target:]` を置ける施策があるかを `PV-100K-LEVERS-01` に書く (起票は improvement-triage)。置けないなら置けない理由を書く。
  完了条件: ① の判定か pending の理由が improvement-log に記録され、② の結論が `PV-100K-LEVERS-01` に書かれている。
  進捗 (2026-12-14): ② 済み (annual の `PV-100K-LEVERS-01` に「導線の施策に `[target:]` は置けない」と理由を記録)。① は右レールへ戻した変更の本番反映が 11-25 だったので窓を W49〜W51 に直し、W49 2.19%・W50 3.06% を中間観測として記録、判定期日 12-21 (pending)。導線の変更の本番反映はオーナーの承認なしに行わない。
- [ ] **EXP-007 (製造品出荷額の商品) を判定日 12-16 に判定し、類似団体のデータ一式を作るかを決める** [S] — `MUNI-DATA-PRODUCT-PILOT-01`（商品領域・KPI `paid-purchases`）。重点2 の構成タスク (W51)。
  判定日が今週に来る。note の売上は 2026-10 の締め額が読めず判定不能なので、売れたかを 0 と読まない。
  ① `data/products/sales-ledger.json` と `data/authenticated/latest.json` で 12-16 時点の販売の記録と最終観測日を読む
  ② 継続・終了・延長のどれかを理由と次の期日つきで `data/business/experiments.json` (EXP-007) に記録する (`/nsm-experiment measure EXP-007`)。判定不能なら延長とし、何が戻れば判定できるか (note の入り直し) を書く
  ③ ② の結果で `MUNI-PEER-DATASET-01` (期日 12-19) を作る・作らない・延ばすのどれかに決めてカードに書く。
  完了条件: EXP-007 の status と判定の理由が台帳にあり、`MUNI-PEER-DATASET-01` の扱いが書かれている。新しい商品は作らない (月次計画)。

### Should（できればやる、3件）

- [ ] **AI 解説の一括生成の結果を数え、送り箱の push の承認依頼を 1 枚にまとめる** [S] — `AI-CONTENT-MISSING-01`（🔴 2 番目・データ領域・不具合）。12-07 から Claude の一括生成で作り直し待ちを作っている。`build-ai-content-queue.mjs` の `missing` の数、送り箱 `data/ai-content-staging/` の件数と監査の通過数をカードに書き、push の範囲 (35 件ずつの commit) をオーナーの承認依頼にする。未公開の指標 118 件をキューに入れるのが意図どおりかも決める。完了条件はカードに数と承認依頼が書かれていること。push はオーナーの承認の後。
- [x] **backlog を目安 200 枚以下に戻し、Phase 0b の完了カードの削除を済ませる** [S] — `BACKLOG-GROWTH-WATCH-01`（管理領域。運用の健全性）。12-12 の総枚数は 226。本文に完了の証拠があるカードを `record-backlog-outcome.mjs` で台帳に記録してから消し、期日を過ぎて残る 48 枚のうち観測・時期待ちで契機が来ていないものは todo-curator に期日の引き直しを渡す。完了条件は `npm run backlog:waits -- flow` の総枚数が 200 枚以下。
  - **実績 (2026-12-15)**: 226 枚 → 195 枚。全 275 枚 (年間計画の 78 枚を含む) を 1 枚ずつ読み、完了 12・統合 2・戻す条件つきで候補へ 22。期日超過は 50 枚 → 8 枚で、残りの 5 枚はオーナーの操作待ち。親カードは `CYCLE-HEALTH-01`、内訳は `docs/02_実装計画/50_バックログ管理基盤の再設計.md`
- [ ] **期日 12-15〜12-20 の効果観測 4 件の判定の材料を improvement-triage に渡す** [S] — `KAKEI-REFLECT-EFFECT-01` / `OPENDATA-RANKING-EFFECT-01` / `OPENDATA-NDB-EFFECT-01` / `MUNI-PRODUCT-CARD-EFFECT-01`（サイト・商品領域・KPI `search-clicks`・`paid-purchases`）。月次計画の W51 の「家計調査の効果観測」。12-19 の週次の計測の後に、各施策の窓の値を `gsc-query.mjs` / `ga4-query.mjs` で取り、判定か pending の理由 (ガードの名前と次の期日) を improvement-triage に記録してもらう。

### Could（余力があれば、2件）

- [ ] **失敗が続く定期 workflow を 1 本ずつ直すか止めるか決める** [S] — `SIMPLIFY-FAILING-AUTOMATION-01`（期日 12-19・不具合）。12-12 の ci-health の cron 異常 2 (workflow-catalog・authenticated-measurement) と #1326 (週次フル検査) を対象にし、決めた結果をカードに書く。workflow の削除はオーナーの承認。
- [ ] **PC のランキングの右レールの下の空きに回遊の導線を足すかを決める** [S] — `RANKING-RAIL-CIRCULATION-01`（期日 12-14・サイト領域・KPI `site-circulation-rate`）。Must 2 の ① の判定の後に、同じ面の施策と交絡しないかを確かめて、足す・足さない・延ばすを書く。実装は localhost までで、本番はオーナーの判断。

### 定常

- 12-19（土）: `npm run weekly:collect` → `/weekly-review 2026-W50` → `/weekly-plan 2026-W52` を続けて行う。CI の週次計測の commit を待ってから集める。
- 12-19（土）の取得の後: `GOOGLE-ADMIN-PROFILE-WIPE-01` — オーナーの入り直しの後に GSC 画面の取得が pass するかを確かめる。`GSC-SOURCE-FRESHNESS-01` — search-growth 側の inspection が 12-10 以降に進んだかを読む。`MAC-MINI-MIGRATION-01` — 二重実行が無いかを読む。
- 12-19: `ADSENSE-PLACEMENT-01`・`ADSENSE-DESKTOP-AUTOADS-01` の期日。閾値エンジンの判定を読む。
- W51 が期日のカード 24 枚 (`npm run backlog:waits -- due --week 2026-W51`)。今週の Must・Should・Could に入れたもの (`MUNI-DATA-PRODUCT-PILOT-01`・`MUNI-PEER-DATASET-01`・`RANKING-RAIL-CIRCULATION-01`・`SIMPLIFY-FAILING-AUTOMATION-01`・`NAV-CLICK-COVERAGE-01`) のほか、観測・時期待ちの年間計画 (`STRATEGY-GATE-ADSENSE-UNITS-01`・`E2E-FAILURE-EVIDENCE-01`・`FISHERY-2024-DB-01`・`REPO-PRIVATE-DECISION-01`・`OPENDATA-DEMAND-WAVE-01`・`GEO-SOURCE-PUBLISH-PERF-01`・`ADSENSE-FORMAT-BY-PAGE-01`・`MODEL-USAGE-COVERAGE-01`・`SNS-REFERRAL-MEASURE-01`・`CYCLE-HEALTH-01`・`CI-LEAD-TIME-01`・`CI-NPM-CACHE-01`・`MUNI-RANKING-EXPANSION-01`・`MUNI-PREF-RANKING-EXPAND-01`・`MUNI-TITLE-MAGNITUDE-01`・`PRODUCT-FUNNEL-DEPLOY-01`・`CI-SPEED-STATIC-GATES-HEAVY-STEPS-01`・`R2-AUTHORITATIVE-GUARD-ENFORCE-01`) は、契機が来ていなければ Should 2 の中で todo-curator が期日を延ばす。`PACKAGES-DEPS-FOLLOWUP-01` (期日 12-20) は今週やらない (重点外)。
- ブログの全型一律の是正・新規生成は今週の Must にしない。

## オーナー作業

- **A8・note の入り直し** (`AUTH-CREDENTIAL-REGISTER-01`): `node packages/ops/src/measurement/refresh-session.mjs a8 --wait-human` と `node packages/ops/src/measurement/refresh-session.mjs note --wait-human`。EXP-007 (12-16) と週次収益の総額が判定不能のまま。
- **GSC 専用プロファイルの入り直し** (`GOOGLE-ADMIN-PROFILE-WIPE-01`): 12-19 の取得の前に。除外理由は取れなかった週の分を後から取れない。
- **`GEMINI_API_KEY` の設置と AI 解説の送り箱の push の可否** (`AI-CONTENT-MISSING-01`)。
- **ブログ 5 本の題名・説明文の承認** (`BLOG-CTR-TITLE-BATCH-04`)。
- **本番反映の可否**: `CF-CPU-URL-01` (期日 12-19) と Must 1 の解説を含む develop の蓄積分。develop→main の PR はオーナーの指示があるまで開かない。
- **AdSense の枠を外す案の可否** (`ADSENSE-PLACEMENT-01`、期日 12-19)。
- **キットの Windows での確認** (`KNOWHOW-PRODUCT-PILOT-01`・EXP-015)。
- **承認待ちの 10 枚** (W49 のレビューの「オーナーへの確認」)。

## NSM実験

- running は EXP-007 (製造品出荷額の商品、判定日 12-16 → Must 3) と EXP-013 (商品案内の 6 週計測、判定 12-26)。EXP-015 (キット) は proposed で、Windows での確認待ち。
- `/nsm-experiment propose` は実行していない。12 月は新しい打ち手を始めない (月次計画)。

## 批判的レビュー

> **技術的に楽しいだけでは？** Must 1 は 12-08 に本番へ出した 4,230 ページの検索の受け皿を作る制作で、検索クリック (★) に向く。Must 2 は回遊率 (★) の施策の判定と、施策 0 件が 6 週続く PV・業務文脈の着地の結論で、重点1 の判断材料。Must 3 は重点2 の判定日。収益に直結しない運用の作業 (backlog の削減・workflow の整理) は Should と Could に下げた。Must 2 は施策の Metric が ga4 のため DG077 が管理領域と判定して warning を出す (12-12 に確認) が、中身は月次計画の重点1 の構成タスクなのでそのまま置く。

> **先週と同じ失敗を繰り返していないか？** W50 の Must 2 は ① の判定日が週の途中 (12-08) に来たのに記録されなかった。W51 は [分割] して判定の記録と結論の 2 つだけにした。W50 の Must 3 はチェックが付いたのに完了条件の数字を満たしていないので、W51 は Should に下げ、完了条件を `backlog:waits -- flow` の数字だけにした。🔴 の上位 2 枚は W49・W50 の Must に入らなかった (DG083) ので、1 番目を Must 1 に、2 番目を Should 1 に置いた。2 番目は次の段が push の承認なので、Must に置いても進まない。ガードレールの計測の鮮度の悪化 (10/11 → 7/11) は、4 件のうち 2 件がオーナーのログイン、2 件が停止・後回しの領域なので、Must ではなくオーナー作業に置いた。

> **今週でなければ意味がないことは？** EXP-007 の判定 (12-16)、AdSense の 2 施策と Workers CPU の期日 (12-19)、家計調査の観測 (12-20)、右レールの導線の決定 (12-14)。GSC 画面は取れなかった週の分を後から取れないので、12-19 の取得の前にオーナーの入り直しが要る。wave-1 の解説は 12-29 を過ぎると監査が ⚠ を出すので、W51 と W52 で 5 指標ずつ書く。

## 関連ドキュメント・施策

- 前週レビュー: `data/reviews/weekly/2026-W49.md` (W50 のレビューは 12-19)
- 今月の重点: `.claude/todo/monthly.md` (12 月、12-04 更新)
- 計測サイクル: `data/measurement-cycle/latest.json` (W49)
- backlog: `MUNI-PREF-RANKING-WAVES-01` / `AI-CONTENT-MISSING-01` / `AUTH-CREDENTIAL-REGISTER-01` / `BLOG-CTR-TITLE-BATCH-04` / `KNOWHOW-PRODUCT-PILOT-01` / `MAC-MINI-MIGRATION-01`
- 年間計画: `MUNI-DATA-PRODUCT-PILOT-01` / `MUNI-PEER-DATASET-01` / `PV-100K-LEVERS-01` / `NAV-CLICK-COVERAGE-01` / `RANKING-RAIL-CIRCULATION-01` / `BACKLOG-GROWTH-WATCH-01` / `SIMPLIFY-FAILING-AUTOMATION-01` / `GOOGLE-ADMIN-PROFILE-WIPE-01` / `GSC-SOURCE-FRESHNESS-01`
- 改善施策: `RELATED-ARTICLES-EFFECT-01` / `OPENDATA-RANKING-EFFECT-01` / `OPENDATA-NDB-EFFECT-01` / `KAKEI-REFLECT-EFFECT-01` / `MUNI-PRODUCT-CARD-EFFECT-01` / `ADSENSE-PLACEMENT-01` / `ADSENSE-DESKTOP-AUTOADS-01` / `CF-CPU-URL-01`
- 打ち手の台帳: `data/business/experiments.json` (EXP-007・EXP-013・EXP-015)

## 次週への申し送り候補

<!-- この週の review ドキュメントで追記される -->
