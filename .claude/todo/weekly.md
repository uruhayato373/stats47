---
title: 今週の計画
type: weekly-plan
week: 2026-W50
date: 2026-12-05
updated: 2026-12-05
status: active
tags: []
---

# 2026-W50 今週の計画

期間: 2026-12-07（月）〜 2026-12-13（日）。12 月の第 2 週。
入力は W48 のレビュー (`data/reviews/weekly/2026-W48.md`、12-05)、12-05 時点の W49 の計画の状態、`monthly.md` (12 月の重点、12-04 更新)、`data/measurement-cycle/LATEST.md` (W48)、`npm run backlog:waits -- due --week 2026-W50`。
無人の定例実行で書いた。人の承認が要る選択 (本番反映・R2 の正本の上書き・search-growth と CTR 候補の採否・AdSense の配置の変更) は「承認待ち」とし、Must の完了条件に入れていない。
W49 は 12-06 まで続くので、W49 の状態は 12-05 時点の暫定で、正式な判定は 12-12 の W49 のレビューで行う。

## 週

- **ISO Week**: 2026-W50
- **期間**: 2026-12-07 〜 2026-12-13
- **Sprint**: 2026-12 の Week 2

## 前週の申し送り

W48 のレビューの「来週への申し送り」41 件を照合した。

| 申し送り | 振り分け | W50 での扱い |
|---|---|---|
| GSC 画面の `auth_required` (cookie の消失の仮説・12-12 に検証) | `GOOGLE-ADMIN-PROFILE-WIPE-01` | Should 2 |
| URL Inspection の段が 2 週続けて失敗・#1327 | `GSC-SOURCE-FRESHNESS-01` | **Must 1** ([分割]) |
| 12-12 の週次の取得が Mac mini で 1 回だけ起動したかの確認 (MacBook の予定タスクは 12-06 に退避済み) | `MACBOOK-SCHEDULED-TASKS-RETIRE-01` | 12-12 の週次レビュー |
| note の売上の `verification_required`・note-published 308/360 | `AUTH-CREDENTIAL-REGISTER-01` | オーナー作業 |
| 計測の鮮度 10/11・ci-health の authenticated-measurement | `MEASUREMENT-MAC-DIRECT-01` | 定常 (土曜の取得のたびに読む) |
| `effect-target-ratchet` FAIL 2 週 | `CONTENT-FOLLOWUP-01` | Could 2 |
| 検索クリックの低下は恒常的と判定・候補が絞れない理由を記録 | `GSC-IMPRESSION-DROP-1113-01` | Could 1 (カードの完了の判断と重複カードの統合) |
| 同じ段差を扱う年間計画のカード (期日 12-09) | `SEARCH-IMPRESSIONS-STEP-1112-01` | Could 1 に併せる |
| データ品質ゲート通過率 100.0% → 87.4% | `DATA-QUALITY-LOOP-01` | Should 3 |
| ranking-integrity の違反 | 見送り | 受け皿のカードが無い (起票待ち) |
| note-circulation の 8 検査 | `NOTE-CIRCULATION-AUDIT-FIX-01` | 見送り (チャネル領域で重点外) |
| `b-kakei-expense-*` 10 本の有料 note のカード | #1064 | 見送り (12-04 の有料記事の整理の後に、対象が残るかを確かめてから) |
| chart-axes の検査落ち | `CHART-TYPE-ROLLOUT-01` | 見送り (全型一律の是正は今週しない) |
| docs-governance の検査落ち | `DOCS-GOVERNANCE-GAPS-01` | 見送り (重点外) |
| GA4 の設定監査が読めない | 見送り | 受け皿のカードが無い (起票待ち) |
| `quality-suite-weekly` の失敗 (#1326) | `QUALITY-SUITE-WEEKLY-RED-01` | 見送り (残りは R2 のデータ側の OGP 欠落 2 件。今週の枠に入らない) |
| ASP の巡回の失敗 | 見送り | アフィリエイトは停止中。weekly:collect から外す件は起票待ち |
| 期日超過 55 枚・backlog 201 枚 | `BACKLOG-GROWTH-WATCH-01` | **Must 3** |
| 🔴 1 番目 AI 解説の値のずれの残り | `AI-CONTENT-PREF-VALUE-SCALE-01` | Should 1 |
| 🔴 2 番目 解説の無いランキング 454 件 | `AI-CONTENT-MISSING-01` | オーナー作業 (`GEMINI_API_KEY`) |
| サイト内回遊率の低下・判定 12-08 | `RELATED-ARTICLES-EFFECT-01` | **Must 2** |
| `site-pageviews`・`work-context-sessions` に施策 0 件 | `PV-100K-LEVERS-01` | Must 2 の ③ |
| AdSense の配置の判定 | `ADSENSE-PLACEMENT-01` | オーナー作業 (配置の変更は承認待ち) |
| パソコンの自動広告の測定 | `ADSENSE-DESKTOP-AUTOADS-01` | 定常 (W50 で測定期間が終わる。判定は期日 12-19) |
| Workers CPU の施策 (未デプロイ) | `CF-CPU-URL-01` | オーナー作業 (本番反映の判断) |
| 家計調査の反映の観測 (12-20) | `KAKEI-REFLECT-EFFECT-01` | 定常 (W51) |
| 家計調査の制作の残り | `KAKEI-PRODUCTION-REMAINS-01` | 見送り (12 月の月次計画で今月は見送り) |
| search-growth 候補の dismiss | 定常 | オーナー作業 |
| CTR 候補 4 件の承認 | `SEO-CTR-CANDIDATES-01` | オーナー作業 |
| 製造品出荷額の商品の判定 12-16 | EXP-007 | 定常 (W51 で判定) |
| 商品案内の 6 週の観測 | EXP-013 | 定常 (判定 12-26) |
| キットの Windows での確認 | `KNOWHOW-PRODUCT-PILOT-01` | オーナー作業 |
| ページ UI の読み残し | `PAGE-UI-REVIEW-COVERAGE-01` | 見送り (重点外) |
| 合計特殊出生率の単位の本番確認 | `UI-FOLLOWUP-02` | 見送り (12-01〜12-03 の本番反映で出ているかを確かめていない。W49 のレビューで状態を読む) |
| 自動アラート #1327 | #1327 | Must 1 で扱う |
| X の投稿と指標が無い | 見送り | SNS は後回し |

## 今月の重点（月次計画より）

- **重点テーマ**: 検索流入と回遊の落ち込みを切り分け、取れていないクリックを動かす (サイト) / 商品の売上の記録を戻し、期日の来る実験を判定する (商品)（→ `monthly.md`）
- **今週この重点で進めること**: 重点1 は、W48 のレビューで検索クリックの低下を「恒常的」と判定したので、月次計画の W50〜W51 の「回遊の低下をページ別に分け、導線を直す」に入る。期日 12-08 の `RELATED-ARTICLES-EFFECT-01` の判定と合わせて Must 2 にした。月次計画の W50 のマイルストーン「7 ページの改稿」(`SEO-CTR-CANDIDATES-01`) は、残りが CTR 候補 4 件の人の承認なので、オーナー作業に回した。重点2 は note の入り直し (オーナー) が先で、EXP-007 の判定は W51。

## 前週の振り返り (W49)

W49 は 12-06 まで続く。12-05 時点の記録から拾った (正式な判定は 12-12 の W49 のレビュー)。

| タスク | 分類 | 状態 | メモ |
|---|---|---|---|
| backlog の期日超過 25 枚の処置と総枚数 230 枚以下 `SIMPLIFY-REVIEW-LOOP-EXECUTION-01` | Must | 一部 | 総枚数は 253 → 201 で 230 以下を満たした (W49 は 12-05 時点で閉じた 69)。期日超過の処置の記録と完了カードの削除は確かめていない。期日超過は 12-05 時点で 55 枚に増えた (W48 期日の 22 枚などが加わった) |
| URL Inspection の結果コミットの衝突を直す `GSC-SOURCE-FRESHNESS-01` | Must | 未達 (暫定) | CI run 47443889786 でも URL Inspection の段が失敗し、`url-inspection-freshness` は FAIL のまま |
| 家計調査の貯蓄・負債のテーマ `KAKEI-PRODUCTION-REMAINS-01` | Must | 未達 (見送りへ変更) | 12 月の月次計画 (12-04 更新) で今月は見送りになった。カードに 12-04 の前提の変更 (楽天の枠は進めない) |
| 県別の市区町村ランキングの 4 週記録 `MUNI-PREF-RANKING-OBS-01` | Should | 完了 | 12-05 の Phase 0b で improvement-triage が記録完了として閉じた (効果ラベルなし) |
| Workers CPU の施策の判定 `CF-CPU-URL-01` | Should | 未達 | 未デプロイのため判定できず、期日を 12-19 へ引き直した |
| `affiliate-ga4-weekly` の確認 | Should | 完了 (不要) | 12-03 に workflow を削除 |
| `quality-suite-weekly` を直すか止めるか `QUALITY-SUITE-WEEKLY-RED-01` | Could | 未達 | 12-04 の週次フル検査も失敗 (#1326) |
| 合計特殊出生率の単位の本番確認 `UI-FOLLOWUP-02` | Could | 未確認 | 12-01〜12-03 に本番反映が 4 回あったが、画面の確認の記録は無い |

**パターン分析**: Must は W45 2/3、W46 2/3、W47 3/3、W48 3/3 で 4 週続けて 2/3 以上。W49 は 12-05 時点で 0〜1/3 の見込みで、原因は Must 2 (CI の原因が未特定のまま 2 週) と Must 3 (週の途中で月次計画が見送りにした) の 2 つ。Must 3 の取り下げは計画どうしの食い違いで、W50 は月次計画 (12-04 更新) の後に書いたので同じ食い違いは起きない。Must 2 は W50 で [分割] して原因の特定までを 1 週の大きさにした。

## 現状サマリー

数値は W48 の計測 (`data/measurement-cycle/LATEST.md`) と W48 のレビューによる。

| 指標 | 現在値 | 比較・目標 |
|---|---:|---|
| GSC clicks (確定 7 日 11-20〜11-26) | 3,480 | 前 7 日比 +2.3%。W44〜W46 (5,042〜5,512) より低い水準が 2 週続く (恒常的と判定) |
| ★ 検索クリック (GSC rolling28d) | 17,634 | 4 週前 (W44) 16,701、W52 目標 20,000 |
| ★ ページビュー (GA4 Japan) | 56,307 | W44 52,955、W52 目標 79,000 |
| ★ サイト内回遊率 (ブログ→ランキング) | 7.2% | 比較 7.8% (下がり続ける) |
| ★ 業務文脈の着地セッション | 4,842 | 比較 4,800 |
| 週次収益 (NSM) | 下限 ¥1,032 (AdSense のみ確定) | note・A8・楽天は判定不能。仮の目標 週 ¥1,500〜1,600 |
| 計測の鮮度 | 10/11 (degraded) | 前週 8/11。gsc が `auth_required` |
| データ品質ゲート通過率 | 87.4% (2,292/2,624) | 前回 100.0% から悪化 |
| インデックス登録率 | 84.6% (stale・11-21) | W48 の行は取得失敗 |
| 公開記事数 | not-measured | — |
| SNS 投稿 | X・Threads は記録なし | SNS は後回し |
| GSC運用サイクル | review-input PASS 8 / FAIL 2 (`effect-target-ratchet`・`url-inspection-freshness`) | FAIL 0 |
| backlog | 201 枚 / 目安 200 | 期日超過 55 枚・W50 期日 14 枚 |

## トレンド機会

今回は Track E (はてな・Google News・Yahoo の RSS) を取得していない (無人の定例実行で外部取得を行わない)。今週の Must は計測の鮮度・回遊の判定・期日超過の処置で埋まっており、時事の記事化は計画しない。

| トレンド | ソース | stats47 データ | アクション |
|---|---|---|---|
| (取得していない) | — | — | — |

## 前週からの持ち越し

- [x] **URL Inspection の段の失敗を直す** — 元: W49 Must 2 (`GSC-SOURCE-FRESHNESS-01`) → 今週 Must 1 ([分割])
- [x] **backlog の期日超過の処置** — 元: W49 Must 1 (`SIMPLIFY-REVIEW-LOOP-EXECUTION-01`) → 今週 Must 3 (主 ID は月次計画の受け皿 `BACKLOG-GROWTH-WATCH-01`)
- [ ] **家計調査の貯蓄・負債のテーマ** — 元: W49 Must 3 (`KAKEI-PRODUCTION-REMAINS-01`) → 見送り (12 月の月次計画で今月は見送り)
- [ ] **Workers CPU の施策の判定** — 元: W49 Should 2 (`CF-CPU-URL-01`) → オーナー作業 (本番反映の判断。期日 12-19)
- [ ] **`quality-suite-weekly` を直すか止めるか** — 元: W49 Could 1 (`QUALITY-SUITE-WEEKLY-RED-01`) → 見送り
- [ ] **合計特殊出生率の単位の本番確認** — 元: W49 Could 2 (`UI-FOLLOWUP-02`) → 見送り

## 改善ログ pending (今週着手対象)

| Tier | Metric | ID | Status | Due | Owner |
|---|---|---|---|---|---|
| 2 | ga4 | RELATED-ARTICLES-EFFECT-01 | effect/pending | 2026-12-08 | claude |
| 1 | adsense | ADSENSE-DESKTOP-AUTOADS-01 | pending | 2026-12-19 | owner |
| 1 | cloudflare | CF-CPU-URL-01 | pending (未デプロイ) | 2026-12-19 | claude |
| 1 | adsense | ADSENSE-PLACEMENT-01 | pending | 2026-12-05 | claude |

- `RELATED-ARTICLES-EFFECT-01`: 期日 12-08。Must 2 で判定する。施策の対象 (ranking→blog の遷移) と回遊率の代表値 (blog→ranking) は向きが違うので、判定には施策の対象の向きを使い、代表値の低下は別に書く。
- `ADSENSE-DESKTOP-AUTOADS-01`: 測定期間 W48〜W50 が今週で終わる。判定は期日 12-19 (W51)。
- `CF-CPU-URL-01`: 未デプロイ。本番反映はオーナーの判断 (オーナー作業)。
- `ADSENSE-PLACEMENT-01`: ベースライン 4/4 週はそろった (W48 のレビュー)。配置の変更はオーナーの承認待ち。期日の引き直しは improvement-triage に渡す。

## 今週のタスク

### Must（絶対達成、3件）

- [x] **[分割] fetch-metrics-weekly の URL Inspection の段が 2 週続けて落ちる原因を特定し、直す変更を develop に入れる** [S] — `GSC-SOURCE-FRESHNESS-01`（サイト領域・ガードレール KPI のインデックス登録率と計測の鮮度）。
  W49 の Must 2 が 12-05 時点で未達のため、完了条件を「原因の特定と develop への修正」までに切った。URL Inspection の最新は 11-21 で 14 日更新が無く、カバレッジ是正キューの再構築も失敗した (#1327)。GSC 画面のログインと違い、オーナーなしで直せる。
  ① run 47443889786 と W47 の run 46085381744 の URL Inspection の段のログを並べ、失敗の場所 (取得・結果コミット・rebase の衝突) が同じかを確かめる。原因を実証データ付きで `GSC-SOURCE-FRESHNESS-01` に書く
  ② 直す変更を develop に入れ、url-inspection の段を手で 1 回動かして `data/gsc/url-inspection/` に 12-07 以降の結果が入るかを確かめる (workflow の定義は main で動くので、main への反映が要るなら承認依頼を書いて止める)
  ③ #1327 の失敗が同じ原因かを確かめ、Issue のコメントに振り分けを書く。
  完了条件: 原因がカードに実証付きで書かれ、修正が develop に入っている。`audit-operations-cycle.mjs --stage review-input --week 2026-W49` の `url-inspection-freshness` が PASS か、PASS にできない理由 (main への反映待ちなど) がカードに書かれている。
- [ ] **関連記事の並び替えの施策を判定し、回遊率の低下をページ種別に分ける** [M] — `RELATED-ARTICLES-EFFECT-01`（サイト領域・KPI `site-circulation-rate`）。重点1 の構成タスク (W50〜W51)。
  ブログ→ランキングの回遊率は 7.2% で下がり続け、施策の判定日が 12-08 に来る。
  ① 12-08 に、施策の対象 (ranking→blog の遷移) を `[target:]` の窓で比べ、improvement-triage に記録を渡す (判定は閾値エンジンか、手動なら実証チェックリストの 3 点を満たす)
  ② GA4 の rolling28d で、blog→ranking の遷移の減少をブログの記事別 (遷移元の上位 10 本) に分け、記事の流入の減少 (`GSC-IMPRESSION-DROP-1113-01` のブログの減少) によるものか、記事あたりの遷移率の低下かを切り分けて `NAV-CLICK-COVERAGE-01` に書く
  ③ `site-pageviews`・`work-context-sessions` に施策が 0 件の件は、②の結果で根拠のある `[target:]` を置ける施策があるかを `PV-100K-LEVERS-01` に書く (起票は improvement-triage)。
  完了条件: ①の判定が improvement-log に記録され、②の切り分けの表がカードにあり、③の結論 (施策を起票するか・置けない理由) が書かれている。導線の変更の本番反映はオーナーの承認なしに行わない。
  - ② 済み (2026-12-06): 表は `NAV-CLICK-COVERAGE-01`。ブログ→ランキングの減少は新しい導線への置き換わりで、ブログからの出口の合計は横ばい。ブログ着地の回遊の低下は流入の減少 -645・率の低下 -963 ページで、リンク数とは対応しない。残り: ① (12-08) と ③。
- [x] **期日を過ぎて残るカード 55 枚に処置を決め、backlog を目安 200 枚以下に戻す** [M] — `BACKLOG-GROWTH-WATCH-01`（管理領域。運用の健全性で、動かす KPI は無い）。
  月次計画の W50 のマイルストーン「期日超過の処置」。12-05 の `backlog:waits -- due --week 2026-W50` で、12-07 より前の期日のカードが 55 枚残り、総枚数は 201 枚で目安を 1 枚超える。
  ① 55 枚を 1 枚ずつ、今週やる・期日を引き直す・消すに決める。年間計画の観測待ちで契機が来ていないものは todo-curator に期日の引き直しを渡す
  ② 本文に完了の証拠があり残作業の無いカードを、`record-backlog-outcome.mjs` で実行台帳に記録してから消す (統合・前提の消えたカードは class `stale`)
  ③ `SIMPLIFY-REVIEW-LOOP-EXECUTION-01` 自身の判定: Must の達成率は W45〜W48 で 4 週連続 2/3 以上を満たした。残る条件の `[target:]` なし 9 件の扱いを書き、閉じるか残すかを決める。
  完了条件: 55 枚すべてに処置がカードか ledger に記録され、`npm run backlog:waits -- flow` の総枚数が 200 枚以下、期日超過が 20 枚以下になっている。

### Should（できればやる、3件）

- [x] **公開中の AI 解説の残り (件数の単位と最新年の照合) を片付ける** [S] — `AI-CONTENT-PREF-VALUE-SCALE-01`（🔴 1 番目・データ領域・不具合）。12-02 に pref-data-mismatch の blocker は 0 件になった。残りの ② 喘息・財政力・木造住宅率・操縦士の「県」の件数の単位、③ 公開の検査に最新年との照合を足すかを決めて直す。完了条件はカードの「食い違う件が 0」と、③の採否の記録。公開 R2 の書き込みはカードの手順に従う。
  - **結果 (12-06)**: カードを閉じた。③ は公開の検査に最新年より古い年を止める blocker (`stale-year`) を足すと決めて入れた。② は原因が生成プロンプトの見本 (「平均を上回る県: N 県」) で、公開中の 2,125 件中 1,878 件が同じ誤り。プロンプトに正しい数え方を渡し、検査 `pref-count-unit` を blocker にした。公開中の分の直しは `AI-CONTENT-COUNT-UNIT-01` (置き換えるか作り直しを待つかの判断待ち)
- [x] **GSC 画面の `auth_required` の原因を確かめ、専用プロファイルの起動を直す** [S] — `GOOGLE-ADMIN-PROFILE-WIPE-01`（サイト領域・不具合・ガードレール KPI の計測の鮮度）。GSC 画面は 4 週のうち 3 週で取れず、W48 分の除外理由は取り直せなかった。`launchAdminContext` の対話経路を一時コピーか `ignoreDefaultArgs` で開くように直し、12-12 の取得の前後で Cookies の SID 件数を数えて仮説を確かめる。元のプロファイルを既定の起動で開かない (カードの禁止)。オーナーの入り直しが要るなら、その手順をカードに書いて止める。
  - **結果 (12-06)**: 起動の直し (57f25c2f9) は同日の本番反映に入っていた。週次の GSC の取得も同じ起動経路を使うので、完了条件の確認は 12-12 の取得で行う (カードを年間計画の 12 月へ移した。手で元のプロファイルは開かない)
- [x] **データ品質ゲート通過率が 100.0% から 87.4% に下がった理由を切り分ける** [S] — `DATA-QUALITY-LOOP-01`（ガードレール KPI のデータ品質ゲート通過率）。不合格は normalized.stale 359 件だけ。検査の追加・閾値の変更か、R2 の正規化 snapshot が実際に古くなったかを、検査の変更履歴 (`git log`) と 2〜3 件の実物の日付で確かめてカードに書く。実際に古いなら作り直しの手順と承認の要否を書く。
  - **結果 (12-06)**: 検査側の誤検知だった。11-14 から正規化 snapshot は中身が同じなら生成時刻を引き継ぐので、「現在から 30 日超え」の判定に中身の変わらない 359 件が掛かった。書き手は 11-30 も失敗 0 で動いていた。判定を外し、R2 に当てて通過率 100% を確かめた (12-12 の監査の記録で確定する)

### Could（余力があれば、2件）

- [x] **検索クリックの低下の調査を締め、重複カードを統合する** [S] — `GSC-IMPRESSION-DROP-1113-01`（サイト領域・不具合）。W48 のレビューで「恒常的な低下・原因の候補 3 つは絞れない」と記録した。カードの完了条件 (絞れない理由がレビューに記録されている) を満たすかを判断し、残りの候補 (語の戻しの効果を 12-29 以降に読む) の行き先を決める。同じ段差を扱う `SEARCH-IMPRESSIONS-STEP-1112-01` (期日 12-09) は統合して閉じる (todo-curator)。
  - 結果 (2026-12-06): 完了条件は W48 レビュー (121・333 行) で満たすので `GSC-IMPRESSION-DROP-1113-01` を閉じ (実行台帳に記録)、残りの確認 (W49 の日次・12-29 以降の語の戻しの効果) を annual の `SEARCH-IMPRESSIONS-STEP-1112-01` (期日 12-12) へ寄せて 1 枚にした。
- [x] **`BLOG-WAVE-2026-11-16-manual` の想定効果値を登録する** [S] — `CONTENT-FOLLOWUP-01`（コンテンツ品質・不具合）。`effect-target-ratchet` が 2 週続けて FAIL。根拠のある `[target: ±N 単位]` を書くか、target を持たない施策として扱う理由を improvement-triage に記録してもらう。
  - 結果 (2026-12-06): オーナー判断で判定不能のまま終了 (`closed-waves.json`)。`audit-operations-cycle.mjs --stage review-input --week 2026-W48` の effect-target-ratchet は PASS (想定効果値欠落 0)。

### 定常

- 12-12（土）: `npm run weekly:collect` → `/weekly-review 2026-W49` → `/weekly-plan 2026-W51` を続けて行う。CI の週次計測の commit を待ってから集める。MacBook の旧予定タスクが止まったかを先に確かめる (`MAC-MINI-MIGRATION-01`)。
- 12-12（土）の取得の後: `MEASUREMENT-MAC-DIRECT-01` — 取得元ごとの成否を記録する。
- `ADSENSE-DESKTOP-AUTOADS-01` の測定期間 (W48〜W50) が終わる。判定は W51 (期日 12-19)。
- EXP-007 の判定は 12-16 (W51)。note の売上が戻らなければ延長を理由つきで記録する。
- W50 が期日のカード 14 枚 (`npm run backlog:waits -- due --week 2026-W50`) は Must 3 の仕分けに含める。観測・時期待ちの年間計画 (`CI-CRON-TIMING-01`・`CI-PR-WAIT-01`・`THEME-PAGE-REVIEW-HELD-01`・`THEME-PAGE-REVIEW-01`・`THEME-SEO-UNIFY-01`・`NOTE-KML-FUNNEL-01`・`GSC-SITEMAP-LASTMOD-01`・`WEB-PUBLIC-UNUSED-ASSETS-01`・`GSC-CANONICAL-REDIRECT-01`・`GSC-404-VALUE-TRIAGE-01`・`RANKING-MAKING-OF-LINK-01`・`RELATED-ARTICLES-BASELINE-01`) は、契機が来ていなければ todo-curator が期日を延ばす。`STATE-R2-MIGRATION-01` (期日 12-12) は今週やらない (重点外)。
- ブログの全型一律の是正・新規生成は今週の Must にしない。

## オーナー作業

- **note の入り直し** (`AUTH-CREDENTIAL-REGISTER-01`): note の売上が `verification_required` で、EXP-007 (12-16) の判定が判定不能になる。`node packages/ops/src/measurement/refresh-session.mjs note --wait-human`。
- **GSC 画面の入り直し**: Should 2 の修正の後で要るかを判断する (`GOOGLE-ADMIN-PROFILE-WIPE-01`)。
- **`GEMINI_API_KEY` を `.env.local` に置く** (`AI-CONTENT-MISSING-01`): 解説の無いランキング 454 件の生成が 0 件で止まっている。
- **CTR 候補 4 件の承認** (`SEO-CTR-CANDIDATES-01`、期日 12-05): 重点1 の W50 のマイルストーン「7 ページ」の残りは人の承認だけ (`npm run search-growth:approve -- --candidate <id>`)。
- **search-growth 候補の dismiss** (`/api/ranking/*/download` の crawled-not-indexed。推奨は dismiss、理由は W48 のレビュー)。
- **本番反映の可否**: `CF-CPU-URL-01` (Workers CPU の施策・期日 12-19) を含む develop の蓄積分。develop→main の PR はオーナーの指示があるまで開かない。
- **AdSense の配置の変更の可否** (`ADSENSE-PLACEMENT-01`): ベースライン 4/4 週がそろった。変えるなら 1 実験 1 レバーで最大 1 件。
- **キットの Windows での確認** (`KNOWHOW-PRODUCT-PILOT-01`・EXP-015)。
- **承認待ちの 9 枚** (W48 のレビューの「オーナーへの確認」)。

## NSM実験

- running は EXP-007 (製造品出荷額の商品、判定日 12-16) と EXP-013 (商品案内の 6 週計測、判定 12-26)。EXP-015 (キット) は proposed で、Windows での確認待ち。
- `/nsm-experiment propose` は実行していない。12 月は新しい打ち手を始めない (月次計画)。

## 批判的レビュー

> **技術的に楽しいだけでは？** Must 1 (URL Inspection の段) と Must 3 (期日超過の処置) は収益に直結しない。Must 1 はガードレール (インデックス登録率が stale・計測の鮮度が degraded) の是正で、GSC の入力が古いままだと review-input の検査が 3 週続けて FAIL になり、検索施策の判定が止まる。Must 3 は月次計画が W50 に置いたマイルストーンで、期日超過が 25 → 55 枚に増え、放置すると期日の意味が無くなる。収益と PV に近いのは Must 2 (重点1 の回遊) だけで、そこは M で置いた。Must 3 の主 ID は管理領域で重点の外のため `npm run docs:check` の DG077 の警告が出る (12-05 に確認) が、月次計画の受け皿の指定を優先した。Must 2 も DG077 で管理領域と判定された (施策の Metric が ga4 のため)。中身は月次計画の重点1 の構成タスクなので、そのまま置く。

> **先週と同じ失敗を繰り返していないか？** W49 の Must 2 は「衝突を直す」と書いたが、原因を確かめないまま週が過ぎた。W50 は [分割] して「原因の特定と develop への修正」までに縮め、main への反映が要るなら承認依頼で止める形にした。W49 の Must 3 は週の途中で月次計画が見送りにしたので取り下げた (計画どうしの食い違い。W50 は月次計画の後に書いた)。🔴 の上位 2 枚は W48・W49 の Must に入っていない (11-30・12-03 起票)。1 番目は blocker が 12-02 に 0 件になって残りが小さいので Should 1 に置き、2 番目はオーナーの鍵待ちなのでオーナー作業に置いた。DG083 の警告になりうるが、Must に置いても進まない作業を Must にしない判断を優先した。データ品質ゲートの悪化はガードレールの悪化だが、検査の変更か実データの古さかが分からず、是正の大きさが決められないので、切り分けを Should 3 に置いた。

> **今週でなければ意味がないことは？** `RELATED-ARTICLES-EFFECT-01` の判定が 12-08、`ADSENSE-DESKTOP-AUTOADS-01` の測定期間の終わりが W50、`GOOGLE-ADMIN-PROFILE-WIPE-01` の仮説の検証期日が 12-12 の取得。GSC 画面は取れなかった週の分を後から取れないので、Should 2 は 12-12 の取得の前に直す。EXP-007 の判定 (12-16) の前に note の入り直しが要る (オーナー作業)。

## 関連ドキュメント・施策

- 前週レビュー: `data/reviews/weekly/2026-W48.md` (W49 のレビューは 12-12)
- 今月の重点: `.claude/todo/monthly.md` (12 月、12-04 更新)
- 計測サイクル: `data/measurement-cycle/latest.json` (W48)
- backlog: `AI-CONTENT-PREF-VALUE-SCALE-01` / `AI-CONTENT-MISSING-01` / `GOOGLE-ADMIN-PROFILE-WIPE-01` / `GSC-IMPRESSION-DROP-1113-01` / `CONTENT-FOLLOWUP-01` / `MAC-MINI-MIGRATION-01` / `AUTH-CREDENTIAL-REGISTER-01` / `SEO-CTR-CANDIDATES-01` / `KNOWHOW-PRODUCT-PILOT-01` / `KAKEI-PRODUCTION-REMAINS-01`
- 年間計画: `GSC-SOURCE-FRESHNESS-01` / `BACKLOG-GROWTH-WATCH-01` / `SIMPLIFY-REVIEW-LOOP-EXECUTION-01` / `DATA-QUALITY-LOOP-01` / `NAV-CLICK-COVERAGE-01` / `PV-100K-LEVERS-01` / `MEASUREMENT-MAC-DIRECT-01` / `SEARCH-IMPRESSIONS-STEP-1112-01`
- 改善施策: `RELATED-ARTICLES-EFFECT-01` / `ADSENSE-DESKTOP-AUTOADS-01` / `ADSENSE-PLACEMENT-01` / `CF-CPU-URL-01` / `KAKEI-REFLECT-EFFECT-01`
- 打ち手の台帳: `data/business/experiments.json` (EXP-007・EXP-013・EXP-015)

## 次週への申し送り候補

<!-- この週の review ドキュメントで追記される -->
