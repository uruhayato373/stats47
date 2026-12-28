---
paths:
  - ".claude/skills/{ads,analytics,management,product,sns,note}/**"
  - ".claude/agents/{a8-report-collector,affiliate-manager,affiliate-operator,ga4-analyst,gsc-analyst,sns-metrics-sync,strategy-advisor,improvement-triage,note-manager,kdp-operator,instagram-strategist,x-strategist}.md"
  - ".claude/scripts/{measurement,ads,note,gsc,kdp}/**"
  - ".claude/hooks/pre-browser-admin-read.mjs"
  - "data/{authenticated,affiliate,nsm,measurement-cycle,products,gsc,ga4,sns,note,adsense}/**"
---
# 計測は週次で記録し、セッションでは記録から判断する

ログインが要る取得元 (A8・楽天・note・KDP・GSC の画面) は、週 1 回の定期実行だけが取得して記録する。
セッション中のエージェントは記録済みのデータから判断し、ブラウザで管理画面を開いて数字を取りに行かない。

## なぜ (2026-10-20 オーナー判断)

- 毎日の取得はログインの維持と入り直しが要り、2 段階認証・セッション切れのたびにオーナーの手が止まっていた
  (KDP は CI でほぼ毎回 `auth_required`、Google は 2 段階認証で自動ログインしない)。
- セッション中のエージェントが、判断のたびにブラウザ (Playwright / browser-use / Claude in Chrome) で
  管理画面を取りに行こうとしていた。記録があるのに取り直すと、ログインの手間とトークンが増え、
  記録と違う時点の数字が混ざる。

## 取得の周期

| 取得 | 周期 | 入口 |
|---|---|---|
| 認証付き計測 (A8・note・GSC 画面の除外理由・KDP・楽天) | 毎週土曜 07:30 (この Mac のスケジュール済みタスク `stats47-weekly-review-2` が週次レビューの最初に起動する。2026-11-14。Mac が眠っていた週は週次レビューで手で回す) | 週次の取得 `npm run weekly:collect` (`scripts/scheduled/weekly-saturday.sh`) の 1 段目 `measurement-session-refresh.sh` がその場でログインし (切れていればキーチェーンの ID/PW で入り直す)、`measurement-collect-local.sh` が取得して develop へ記録する。ログインは Mac だけが持ち、CI へは渡さない (2026-10-20 に CI の取得を撤去。`MEASUREMENT-MAC-DIRECT-01`) |
| 週次の計測→記録→改善サイクル | 毎週土曜 JST 02:00 (計測)。施策の記録は土曜の週次レビューの中 | `fetch-metrics-weekly.yml` (GSC・GA4 は API。ログイン不要)・`/weekly-review` Phase 0b |

認証付き計測は土曜の週次レビューの最初に `npm run weekly:collect` で取り、同じレビューが計測 state を作り直して読む。ログイン切れは、毎朝の確認と金曜の実際に開く確認で先に見つける。取れなかった取得元と、やっていない週は review-cadence-guard が Issue にする。記録は次の取得まで 8 日間「今の値」として使う
(鮮度の判定と保管庫からの復元が共有する `packages/ops/src/measurement/sources.mjs` の `MEASUREMENT_MAX_AGE_MS`)。
セッションが切れて取得に失敗した取得元は、オーナーが `npm run auth:recover -- <取得元>` で入り直し、失敗した分だけを取り直す。取り直さなければ次の土曜までその取得元が「判定不能」になる。それを毎日の取得で埋めない。

## 判断に使う記録

| 知りたいこと | 記録 |
|---|---|
| 認証付き計測の成否・観測日 | `data/authenticated/latest.json` |
| note・KDP の売上 | `data/authenticated/revenue-history.json`・`data/products/sales-ledger.json` |
| A8 の成果 / 楽天の成果 | `data/affiliate/a8-results.json` / `data/affiliate/rakuten-results.json` |
| 提携の状態 (A8 / ASP 横断) | `data/affiliate/a8-catalog.json` / `data/affiliate/affiliate-catalog.json` |
| note の記事別の閲覧 | `data/note/dashboard/latest.json` (`weekly:collect` の 2 段目。認証付き計測の後) |
| アフィリエイトの表示・クリック (GA4) | `data/affiliate/ga4-affiliate-history.csv` |
| 週次収益 (NSM)・計測の鮮度 | `data/nsm/weekly-snapshots/`・`data/measurement-cycle/latest.json` |
| 検索の実績 (GSC) / 除外理由 | `data/gsc/snapshots/<週>/`・`data/gsc/LATEST.md` / `data/gsc/coverage-drilldown/` |
| 閲覧 (GA4) | `data/ga4/snapshots/<週>/`・`data/ga4/LATEST.md` |
| SNS の指標 | `data/sns/metric-snapshots/` |
| AdSense | `data/adsense/LATEST.md` |

GSC・GA4 の週次記録と記事台帳を週やページをまたいで突き合わせるときは、集計スクリプトを新しく書く前に
`npm run metrics:sql -- "select ..."` で引く (表と列は `--tables`。毎回 `data/` から `:memory:` に読み、ファイルには書かない)。
`_28d` の表は週ごとに直近 28 日の合計を持ち、隣の週と重なる。週をまたいで足さず、週の比較には `_7d` の表を使う
(`_7d` は 2026-W46 から)。

記録に無い粒度 (ページ × 検索語など) が判断に要るときは、ログインの要らない API の read-only 照会
(`node .claude/scripts/metrics/gsc-query.mjs` / `ga4-query.mjs`) を使ってよい。

## 守ること

1. **ブラウザで取りに行かない。** 管理画面の数字・提携の状態・売上は上の記録から読む。
2. **記録が古い・欠けているときは「判定不能」と書いて進める。** 最終観測日と失敗した取得元
   (`latest.json` の `status`・`code`) を添える。ブラウザで取り直す提案はしない。0 円や成功として扱わない。
3. **例外** (この場合だけブラウザを使ってよい):
   - オーナーが会話で、その取得・確認を明示的に頼んだ
   - 外部への変更そのもの (投稿・提携申請・出品・公開) と、その直後の反映確認
   - 定期実行で失敗した取得元の復旧 (ログインの入り直し) をオーナーが頼んだ
4. 定期実行の失敗に気づいたら、復旧が必要なことを 1 行でオーナーに伝える。セッション切れだけなら、`refresh-session.mjs <src>` による
   キーチェーンの再ログイン 1 回は agent が実行してよい (値は読まない。GSC は対象外)。2 段階認証・CAPTCHA・失敗印で止まったら、それ以上は試さず
   `npm run auth:recover -- <src>` をオーナーへ渡す (範囲の正典は `docs/01_技術設計/07_Playwright認証プロファイル.md`「agent が使ってよい範囲」)。
   再ログインできても、計測値は次の土曜の記録から読む (1〜3 は変わらない)。
5. **hook が止める (2026-10-20)。** ブラウザ MCP で読むための管理画面を開く操作は `.claude/hooks/pre-browser-admin-read.mjs` が、
   読み取りスクリプトの実行と browser-use での管理画面は `.claude/hooks/pre-bash-safety.js` が止め、代わりに読む記録を返す。
   判定と対象の画面・スクリプトの一覧は `.claude/scripts/measurement/admin-read-guard.mjs`。例外 3 のうち「オーナーが頼んだ」ときは、
   `node .claude/scripts/measurement/admin-read-guard.mjs --allow "<オーナーの依頼の引用>"` で 60 分だけ通す (引用は `.local/` のログに残る)。
   投稿・申請・出品の画面は対象にしていない。X の分析画面は週次の記録が無いので対象外 (記録を作らないと 2026-11-30 にオーナーが決めた)。

## 既知の制約

- 収益は日 × 商品 × 種類の明細 `data/revenue/daily/<チャネル>-<年月>.json` に持ち、週次の判定はここから出す (2026-12-02)。
  週次の取得は毎回、KDP は昨日までの 35 日 (「ロイヤリティの見積り」の画面の期間指定)、note・楽天は前月の 1 日〜昨日を取り直す。
  AdSense は週次の CI が書く日別の記録から、Mac の取得が明細を作る (`write-adsense-daily.mjs`)。
- KDP の「ロイヤリティの見積り」で選べるのは約 90 日前まで。それより前の Kindle は月別の確定ロイヤリティ
  (`data/products/sales-ledger.json`) だけで、日別は無い (2026-12-02 時点の明細は 2026-09-03 から)。
- A8 は stats47 だけの日別を取れない (日別のレポートは doboku-note と共用の口座全体)。サイト別の発生額が 0 円の月 (または通算) だけを
  「取得して 0 円」として明細に書き、発生がある月は日に割らず判定不能にする (`packages/ops/src/metrics/asp-daily.mjs`)。
- 過去分の取り直しは `node .claude/scripts/measurement/backfill-revenue.mjs <kdp|note|rakuten|a8>` (オーナーが会話で頼んだときだけ。
  ログインの要る取得元は上の 5 の許可の後)。
- GSC の除外理由の内訳はその時点の書き出しなので、取得に失敗した週の分は後から取り直せない。
