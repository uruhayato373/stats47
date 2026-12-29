---
name: weekly-review
domain: strategy
description: 週次レビューを生成する。決定的な実績収集、計画差分、成果・課題・学びを記録する。Use when user says "週次レビュー", "今週の振り返り", "週次まとめ".
primary_agent: strategy-advisor
---

# weekly-review

当週の計画と実測を突合し、`data/reviews/weekly/YYYY-Www.md`
へ週次レビューを保存する。詳細なfield定義と出力templateは`reference/runbook.md`を必要なsectionだけ読む。

## 引数

`$ARGUMENTS`は`YYYY-Www`。省略時は期限が来ている週 (`node .claude/scripts/management/check-review-cadence.mjs` の「期限が来ている週次レビュー」。土曜からは直前に終わった週)。終わっていない週は受け付けない。

**毎週土曜に実行する** (2026-10-10 オーナー決定)。同じ土曜の 02:00 JST に fetch-metrics-weekly が前週 (月〜日) を計測している。ログインが要る取得と週次監査は、このレビューの最初に `npm run weekly:collect` で回す (単独の自動起動はしない。2026-11-08 オーナー決定)。計測 state の作り直しと改善施策の記録 (旧 CI の無人 triage) もこのレビューの中で行う (Phase 0b)。snapshot・GSC 入力契約などの週を取るコマンドには対象週を必ず明示する (省略すると実行日の週 = 終わっていない週になる)。続けて `/weekly-plan` で来週分の計画を書く。期限は土曜、土曜当日は催促だけで、日曜の朝から review-cadence-guard が Issue にする (やっていない週だけ知らせる)。

## 無人で実行するとき (スケジュール済みタスク)

毎週土曜 07:30 に、この Mac のスケジュール済みタスク `stats47-weekly-review-2` (`~/.claude/scheduled-tasks/stats47-weekly-review-2/SKILL.md`)
が、取得 → このレビュー → `/weekly-plan` までを人の確認を待たずに進める (2026-11-14 オーナー決定)。無人のときは次のように読み替える。

- オーナーに入り直してもらう箇所は行わない。2 段階認証・CAPTCHA で止まった取得元は「判定不能」と理由を書き、報告の「オーナーの入力が要るもの」に載せる。
- 人の承認が要る選択 (search-growth 候補の承認・構えの変更・実測が足りないマスの評価) は「見送り・承認待ち」を既定にし、選んだ理由を本文に残す。
- Phase 4 の次週計画まで実行する (タスクの依頼範囲に含まれる)。
- 分業は、決定的な収集 = sonnet の agent 1 回、施策の記録 = `improvement-triage`、本文と計画 = `strategy-advisor` 1 回。収集・再確認のための agent を足さない (`.claude/rules/model-prompting.md`)。
- **CI の週次計測を待ってから集める。** 02:00 の `fetch-metrics-weekly` は遅れて 07 時台に走ることがある (2026-11-21 は 07:35〜08:42)。
  `git fetch origin && git log origin/develop --oneline --grep "weekly snapshot <週>"` が空のうちは Phase 0/1 の収集を始めず、
  `gh run list --workflow fetch-metrics-weekly.yml --limit 1` の run を `gh run watch <id> --interval 60` で待ってから取り込む。
  先に集めると GSC・GA4・AdSense の当週の行が無く、手元で作った `data/nsm/weekly-snapshots/<週>.json` などが CI の commit とぶつかって pull が止まる。
  `npm run weekly:collect` は CI と別の取得なので待たずに起動してよい。
- **取り込みに `--autostash` を使わない** (stash が残り、別のセッションの作業と混ざるため)。途中の取り込みは `git fetch origin && git merge --ff-only origin/develop`
  (作業中の変更と重なれば止まる)、push の前は自分の変更をコミットしてから `git pull --rebase origin develop` する。
- **push 前の rebase で衝突したら:** 衝突が `.claude/todo/backlog.md` だけなら `node .claude/scripts/management/resolve-backlog-conflict.mjs` でカード単位に解き、
  exit 0 なら `GIT_EDITOR=true git rebase --continue` で進める。exit 1 (同じカードを両側が別々に変えた)・exit 2 (ほかのファイルも衝突) なら
  `git rebase --abort` して、commit をローカルに残したまま報告する。手で衝突を解かない。
- **モデル使用量は commit の前に記録する** (`npm run model-usage:collect && npm run model-usage:report`)。`.claude/state/metrics/model-usage/` をレビューと同じ commit に入れる。
- **自動アラートの回収は無人でも行う** (2026-11-23 オーナー決定)。下の「自動アラートの回収」のコメント (`gh issue comment <番号> --body "→ 振り分け: …"`) を付け、
  元の workflow のファイルが `.github/workflows/` から消えているアラートは「→ 振り分け: 見送り (<撤去した commit>)」を付けて `gh issue close <番号> --reason "not planned"` で閉じる。
  Issue のコメントと close 以外の GitHub への書き込み (PR・ラベル・本文の書き換え) はしない。

## 最初に: 週次の取得を起動する

レビューを始めたら、まず週次の取得をバックグラウンドで起動する。認証付き計測 → note の計測 → 週次監査 11 本を
順に回し、合計 1〜2 時間かかる。終わるまでに Phase 0 を進め、Phase 0b の前に結果を読む。

```bash
npm run weekly:collect   # = scripts/scheduled/weekly-saturday.sh。ログは ~/Library/Logs/stats47/weekly-saturday.log と <段>.log
```

ログインが切れた取得元 (KDP・GSC の画面など) は、オーナーに `npm run auth:recover -- --required` を実行してもらう。
入り直しから、失敗した分だけの取り直しまで続く。この Mac 以外では取れない (ログインは Mac だけが持つ)。

## Phase 0: NSM snapshot

```bash
node .claude/scripts/metrics/snapshot-weekly-metrics.mjs [YYYY-Www]
```

同じ週次証拠として KPI ツリーを検証・再生成する (履歴は git の履歴を読む)。

```bash
npm run business-plan:check
npm run business-plan:build-state
```

計測の鮮度は `data/measurement-cycle/latest.json` の sources と `npm run measurement:status`、イベントの計装状態は `.claude/rules/analytics-event-standards.md` の台帳、次の行動と開始ゲートは `data/business/domain-stances.json` の構えとゲート・`data/business/experiments.json` の実行中の実験と判定日・`.claude/todo/monthly.md` を読み、
未計測を0にせず、開始ゲート未達の施策を実行済みと扱わない。

既存snapshotがあれば再生成しない。上書きが必要な根拠がある時だけ`--force`を使う。

続けてGSC入力契約を検査する。

```bash
node .claude/scripts/gsc/audit-operations-cycle.mjs --stage review-input --week [YYYY-Www]
```

FAIL項目はレビュー本文の`Blockers`へ転記する。レビュー作成前なので、この段階ではreview/planの欠落自体は検査しない。

## Phase 0b: 計測 state の作り直しと施策の記録

2026-10-26 に CI の無人 triage (`improvement-cycle-weekly.yml`) と週次要約 (`weekly-metrics-issue.yml`) をやめ、
同じ処理をここで行う。対話のセッションは `.claude/` に書けるので、提案ファイルを経由せずに台帳を直接更新する。

0. 週次監査の結果を読む (2026-10-26 に CI の週次監査 11 本から移した)。冒頭で起動した `npm run weekly:collect` が、
   認証付き計測・note の計測の後に専用 clone で 11 本を回し、記録を develop へ push して、
   要約を作業フォルダの `.local/weekly-audits/<当日>/summary.md` へ写す。終わったら `git pull` する。
   各段と 11 本の結果は管理画面 `/ops/mac-schedule` でも見られる。要約が無い・当日でない (取得が途中で落ちた) ときは、
   ログ `~/Library/Logs/stats47/weekly-saturday.log` を読んでから、監査だけをここで走らせる
   (1 本ずつ順に走るので background で始めて他の段を進める。Mac からだと internal-links だけで 1 時間前後かかる)。

   ```bash
   npm run weekly:audits        # 要約は .local/weekly-audits/<日付>/summary.md、各ログは同じ場所
   ```

   ❌ / ⏱ の監査はログを読み、仕組みの故障は Blockers、内容の問題 (リンク切れ・出典・データ品質など) は「課題・ブロッカー」と
   バックログカードへ書く (2026-10-26 から Issue は作らない)。ここで走らせた回の `data/` の記録はレビュー本文と一緒にコミットする。
1. 認証付き計測の成否を見る (`npm run measurement:status`)。失敗した取得元があれば、オーナーに
   `npm run auth:recover -- --required` を実行してもらう (失敗した分だけを取り直す)。`npm run auth:status -- --metrics` の表をレビュー本文に貼る
   (「記録なし」を 0 や成功と読まない)。2026-12-19 は新しい取得の初回なので `AUTH-CREDENTIAL-REGISTER-01` に結果を書き、2027-01-16 は `-- --compare 2026-12-18` の表で前後 4 週を比べて同じカードを判定する。取り直せない取得元は判定不能として Blockers へ。
2. 計測 state を作り直す。02:00 の計測の後に入った認証付き計測を state に入れるため。

   ```bash
   git fetch origin && git merge --ff-only origin/develop   # weekly:collect が push した記録を取り込む (作業中の変更と重なれば止まる。stash しない)
   bash .claude/scripts/metrics/refresh-measurement-cycle.sh [YYYY-Www]
   ```

   `data/measurement-cycle/latest.json` の `week` が対象週であることを確かめる。違えば土曜 02:00 の
   `fetch-metrics-weekly` が失敗しているので、手動起動してから作り直す。
3. `improvement-triage` agent に施策の記録を渡す。対象は `latest.json` の `improvements.overdue` と、
   `data/effect-verdict/verdicts-<week>.json` で `effect/pending` 以外になった施策 (判断の規則は agent 定義の
   「週次レビューでの記録」)。agent は improvements.md・詳細ログ・backlog を直接更新する。
4. `npm run docs:check` で DG079 / DG080 (施策の KPI と目標値) を確かめる。閉じた・更新した・起票した施策の ID は
   レビュー本文の「計測→記録→改善サイクル」節に書く。
5. 週次要約を出す: `node .claude/scripts/metrics/generate-weekly-metrics-issue.mjs --week <YYYY-Www>`。
   以下の Phase で「週次メトリクス Issue」と呼ぶのはこの出力である (CI は 2026-10-26 から作らない)。
6. 完了したバックログカードを消す (2026-10-26 オーナー決定)。本文に完了の証拠 (検証コマンドの結果・PR / commit・読み戻しの確認) があり、
   その後ろに残作業 (「残り」「未完了」) が無いカードだけ。1 枚ずつ
   `npm run backlog -- done --id <ID> --class <割当表の class> --gate-commands "<本文にある検証コマンド>" --gate-pass --evidence "<完了の証拠の要約>"`
   で閉じる (行の削除と実行台帳への記録を 1 回で行う)。同じ成果のカードは `merge`、やらないと決めたカードは `drop --reopen-when <日付か条件>`。
   閉じた ID はレビュー本文の「計測→記録→改善サイクル」節に書く。
7. **承認待ちをまとめて聞く (2026-11-14 オーナー決定)。** `npm run backlog:waits -- approvals` の表を、レビュー本文の
   「オーナーへの確認」節にそのまま載せ、会話でも見せる。表は `[待ち:承認]` のカード (公開・本番反映・正本の上書きなど、
   オーナーの可否を待つもの) で、1 枚ずつではなく一覧で可否をもらう。可と返ったカードは、その場で担当 agent が実行し、
   完了したら 6 の手順で消す。否・保留のカードは理由を本文に 1 行書く。作り直せる生成物の R2 への push と、検査・再生成の
   workflow の起動は承認が要らないので、この表を待たずに実行する (線引きは `todo-standards.md` §7)。
8. **引継ぎと流入・流出を確認する。** `npm run backlog:waits -- handoff` と期日表をIDで突合する。今週確認する対話作業の進捗・検証結果・次の1工程か保留理由を原票へ戻す。
   同じIDの再起票や、初回確認だけでの完了扱いを避ける。
   `npm run backlog:waits -- status` の枚数の収支と KPI の表を「計測→記録→改善サイクル」節にそのまま貼る (`CYCLE-HEALTH-01` が 4 週分を比べる)。未測定は未測定のまま書く。
   `npm run backlog:waits -- flow` の今週の起票数・実装完了・整理・統合・見送り・総枚数も同じ節に書く。
   総枚数が目安を超えている週は、次週計画の Must に削減 (完了カードの削除・統合・期日超過の整理) を 1 つ入れる。
   週次監査 consistency の backlog-board と backlog-checks を確認。未分類を原票に戻し、`npm run backlog:waits -- board --aged --ready --limit 5` から未着手の先頭を1工程に絞る。候補を計画に追加しなかった理由も引き継ぐ。
   読取検査の失敗は対象IDに集約。PASSだけでカードを閉じない。実行記録は削除前に付ける。過去に起票日が残っていない分は不明。
   期日を過ぎたカード (`npm run backlog:waits -- due --week <YYYY-Www>`) は、今週やる・`update --due --reason` で引き直す (実測と次に見る日の理由が要る)・閉じるのどれかに決める。

## Phase 1: 実績収集

収集専用subagentは起動せず、以下のtrackを同一セッションの並列tool callで読む。

| Track | SSOT / command |
|---|---|
| 開発 | `git log --since`、`git status --short` |
| コンテンツ | R2 blog/ranking snapshot、topic/remediation queue |
| 性能・流入 | GSC / GA4の確定7日summary、SNSの最新snapshot |
| 検索の需要 | アクセス・需要・人気の質問はまず `data/gsc/DEMAND-LATEST.md` (長期は `demand-history.csv`) を読み、期間とキーワード表の捕捉率を添えて答える。生の `snapshots/<週>/queries.csv` から直接答えない |
| 検索成長 | `npm run search-growth:status`、`npm run search-growth:next -- --limit 10` |
| GSC画面監査・技術是正 | `data/gsc/ui-audits/`、`data/improvement/gsc-improvement/improvement-log.md`、`.claude/todo/backlog.md`。全除外理由・メッセージ・拡張の監査、本番反映、Google再検証を `.claude/skills/analytics/gsc-improvement/SKILL.md`「画面監査・技術是正とレビューへの引き渡し」に従って読む。新通知・監査から7日超・確認期日到達なら該当画面を再確認し、取得不可はBlockersへ |
| NSM実験 | `.claude/skills/management/nsm-experiment/reference/` |
| 週次収益 (NSM) | `node .claude/scripts/metrics/generate-weekly-metrics-issue.mjs --week <YYYY-Www>` の「週次収益 (NSM)」節。欠測は 0 円ではなく「判定不能」。AdSense は 2026-10-11 に手動枠で再開し、再開後に取得できなかった週は判定不能 (停止中の 2026-W35〜W41 だけ ¥0) |
| AdSense の配置 | `data/adsense/LATEST.md`・`history-units.csv`・`impact-LATEST.md` と KPI `ad-yield`。運用は `/adsense-improvement`。再開後 4 週 (W42〜W45) はベースライン期間で配置を変えない。取得が 0 行 (`manifest.json` の `status: error`) なら Blockers へ (`ADSENSE-PLACEMENT-01` 手順⑤) |
| X のブックマーク | `weekly:collect` の段 x-bookmarks が台帳 `data/x-bookmarks/bookmarks.json` に足した未判定 (`verdict: "untriaged"`) の行を、`.claude/skills/sns/x-bookmarks/SKILL.md` の手順で判定し、展開先の台帳へ渡す。判定した件数と adopt の一覧をレビューに書く |
| 広告の配置 (撮影) | `weekly:collect` の段 ad-layout が書く `.local/ad-layout/<日付>/manifest.json` (管理画面 `/ads/layout`)。管理画面の警告の件数と、manifest の `adTraffic.leaked` (通った広告・計測の通信。0 件であること) と `passedThirdPartyHosts` に広告・計測の host が無いことを読む。通信が 1 件でも通った週は本番の撮影をやめ、開発サーバーで撮る案へ戻すかをオーナーに聞く (AD-LAYOUT-WEEKLY-CAPTURE-01)。段が落ちた週は Phase 0b のログで原因を読む |
| 楽天アフィリエイト成果 | 認証付き収集の `rakuten` (毎週土曜。`rakuten-report.mjs` が管理画面の JSON から当月・前月の発生と確定を読み `data/affiliate/rakuten-results.json` へ) を週次 Issue の「週次収益 (NSM)」の楽天行で確認する。収集が失敗・10 日超なら判定不能として Blockers へ。**収集が止まっている週だけ**、オーナーに管理画面の成果レポートを見てもらい `npm run rakuten:record -- --month <YYYY-MM> --orders <件> --estimated-yen <円> [--confirmed-yen <円>]` で記録する。値を推測で入れない |
| 認証付き計測 | `npm run measurement:status` + `data/authenticated/latest.json`。48時間超・取得失敗・status-only・成果未取得をBlockersへ分離する。生データはprivate R2、現在の収集状態を過去週の実測にしない |
| 計測→記録→改善サイクル | `data/measurement-cycle/LATEST.md`（Phase 0b で作り直したもの。週次メトリクス Issue の「🔁」節と同じ。GA4 回遊・GSC 判定目印・PSI / Cloudflare / SNS の週次要約を含む）。state の週が当週と違う・Phase 0b の記録を終えていない週は Blockers、未登録 custom dimension の登録と再ログインはオーナー作業として申し送る。個別の再照会は `node .claude/scripts/metrics/ga4-query.mjs`。Cloudflare の行は Worker の CPU の 1 日平均と月換算額・route 上位 3 (CPU 割合と 1 URL あたりの描画回数) を読み、月換算が $10 を超えるか `workers-route-*` の違反がある週は performance-auditor に切り分けを頼む (CF-CPU-ISR-01)。GSC は毎週、送信済みビューの登録済み・未登録と前週差、理由別の件数と検証の状態、「ブロックされましたが登録」の件数、Googlebot の POST と HTML の件数を読む（表の行は runbook の「計測→記録→改善サイクル」。未取得は 0 と書かない） |
| note配信計画 | `npm run -s note:rollout -- --json` の公開済み記事から28日後の点検対象を選ぶ。無料記事からの送客、購入案内の表示と外部遷移、実売・返金、制作時間を別々に記録する。会員連載は月2本の進み具合と掲示板の要望を読み、開始3か月時に有料継続と運営時間を点検。未計測は保留。判断を来週の候補へ戻す（note戦略「商品と会員実習の配信計画」） |
| 商品 | `data/products/PRODUCT-LEDGER.md` (Phase 0b で作り直す)。期日の来た価格実験と商品群は、`data/products/price-history.json` の判定基準で続ける・変える・止めるを決め、決めたら `data/products/product-strategy.json` の該当する商品群の `stance`・`priceRule`・`nextReviewOn` と `basis` (`decidedOn` = 決めた日、`sections` = 理由を書いた戦略の文書の節) を上書きし、理由そのものは戦略の文書へ書く (履歴の一覧は作らない) |
| GA4の設定 | `data/measurement-cycle/LATEST.md` の「GA4 の設定の変化」(週次の記録は `data/google-admin/audits/<週>.json`)。追加・削除・問題があれば意図した変更か確かめ、意図しないものはバックログへ起票して改善につなげる |
| SEOの提案 | `data/seo/latest-review.json` と `data/seo/proposals/`。サイトを変えない提案は PR を作らず develop へ記録されるので、ここで読み、担当へ渡すものを起票する |
| 検索語の競合・ページの無い語 | 週次監査 search-overlap のログ (`npm run gsc:query-overlap`・`npm run gsc:unanswered`)。ページの無い語は、既存指標の言い換え・公式統計で答えない語を除いてから、残りを INDICATOR-CANDIDATES-01 へ observe する |
| データ品質キュー | `data/data-quality/checks/{LATEST.md,queue.json}`（Phase 0b の `npm run weekly:audits` (ranking-integrity) が毎週生成。`npx tsx packages/ranking/src/scripts/build-data-quality-queue.ts` で再生成）。処置 1 誤り〜4 noindex 候補の件数を前週と比べ、「新規検出 ≤ 処置件数」かを書く (DATA-QUALITY-LOOP-01)。2〜4 は配信年からの推定候補で、公式の最新公表は未照会 |
| 出典ページの変化 | `data/provenance/source-watch.md`（`npm run weekly:audits` の provenance が毎週生成）。新しい年の表記が増えた出典は、指標ごとに `provenance.restore` の手順で取り込むカードを起票する |
| 計画差分 | `.claude/todo/weekly.md` |
| note画像資産 | `npm run -s note:images:audit -- --json` の `summary` (`docs31Tracked` = docs/31 に紛れ込んだ追跡ファイル数。0 以外は違反)。週次CIの `note-circulation-audit` artifact の `note-image-assets.json` は `--verify-r2` 付きで、公開 R2 の本文・生成 AI 背景の欠落 (`NOTE_R2_BODY_MISSING` / `NOTE_BACKGROUND_MISSING`) を示す。正典 `.claude/rules/note-image-assets.md` |
| 教材の展開 | `npm run -s reference:expansion -- status --json` の `totals` (展開先ごとの済み・企画中・見送り・未着手)。未着手が前週より増えた展開先は、担当 (正典 `.claude/rules/reference-source-standards.md` §5) を来週の計画で指名する |
| noteカード表示 | `npm run note:cards:audit -- --browser-verify --previous data/note/card-visibility-latest.json --output data/note/card-visibility-latest.json` の `summary`。公開HTMLで空の候補はブラウザ描画で確定し、カード前の余分な空段落も検出。ブラウザ検証失敗があれば `--retry-unknown-from <直前report> --output <同report>` で失敗記事だけ再確認。取得・検証失敗は0件扱いしない。スクショは異常時だけ `--screenshots /tmp/note-card-screenshots --max-screenshots 3` で一時取得 |
| note公開記事の採点 | `npm run note:published:audit` の `summary` (`data/note/published-audit-latest.json`)。公開ページの実物から、型でない本文画像・画像の重複・元データカードの行き先・古い年を記事ごとに採点する。ログイン不要・noteへは書かない。点数の低い記事から是正する |
| ページUI週次確認 | `data/page-quality/metrics/ui-review-latest.json` (`quality-suite-weekly` の page-quality job が毎週土曜に更新)。`auditGeneratedAt` が当週か、`reviewStatus`、`readCoverage` の読んだ切り出し / 読むべき枚数、agent 指摘件数 (`findings`)、新規の機械検出件数 (`newViolationCount`) を書く。監査が当週に無い・`reviewStatus` が `not-run`/`blocked`・読み残し (`readCoverage.unreadScreens`) がある週は Blockers へ。読み残したページは確認済みに数えない。正典 `.claude/rules/page-quality-standards.md` |
| 事業計画 | `data/business/domain-stances.json` + `data/business/experiments.json` + `data/business-plan/kpi-tree.json` |
| モデル使用量 | `npm run model-usage:collect && npm run model-usage:report` → `.claude/state/metrics/model-usage/latest.json` の `proposals` / `canary`。提案は採否だけ決め、frontmatter・workflow は canary 合格を見てから変える (`.claude/rules/model-prompting.md`「継続最適化サイクル」)。canary 未実施で費用の大きい提案は今週の Should に 1 件まで |
| Kindle | `data/products/kdp/listings.json` + `data/products/sales-ledger.json` + `data/products/kdp-weekly-publication.json` |

各snapshotの期間、取得日、freshnessを保持する。行が無い場合を推測の0へ変換せず、
`not-measured` / `not-instrumented` / `insufficient-data`を区別する。

GSC/GA4は次の用途を混在させない。

- `finalized7d` と直前の重複しない `previous7d`: KPI、WoW、フェーズゲート。
- `rolling28d`: page/query/deviceの機会発見。前回snapshotとの差をWoWと呼ばない。
- GA4のKPI: Japan-only clean slice。rawは汚染監視だけに使う。

詳細なcommand、field、backlog/alert対応は`reference/runbook.md`のPhase 0〜2だけを参照する。

Kindle は既刊の売上 (`data/products/sales-ledger.json`) を収益として読むだけにする。**KDP は 2026-12-03 のオーナー決定で外した** (事業戦略 §4.4)。本棚の同期・週次ゲートの再生成・既刊の品質の検査はしない。

### サイト成長施策

通常の承認や効果観測を待たず実装済みの施策を事後評価する。ローカル検収・一部統合 (partial)・公開・効果を分け、対象URL、変更前の数値と期間、公開日、併行変更を照合する。単独効果を識別できない場合は明記する。拡大・修正・縮小・撤回の推奨と根拠を残す。観測不足は判定だけを繰り越し、次の実装は止めない。

`npm run growth:queue -- review YYYY-Www` に対象週を渡す。「計測→記録→改善サイクル」に、週内の検収IDと証拠、実行不能の理由・解除条件、GSCと国内GA4の確定期間・前週差を記す。現在地を過去週の実績に含めない。公開履歴と効果判定の原票を照合し、未公開・観測中・未取得は効果不明とする。同じ出力の「効果判定」(その週に確定した分) と「残り」(工程ごとの未処理件数と記録日。「未取得」は 0 件ではない) に、モデル使用量とやり直し、読者が次の比較へ進めたかを合わせて次の優先工程を最大2件選び、根拠とともに同節の独立行に `growth-focus: A1 B2` の形式で実際のIDを記す。該当なしは `growth-focus: none`。次の実行時に読む。レビュー中にキューの実行・再開はしない。

直したページの前後は `npm run growth:pages` で比べる。公開日の翌日からの28日がそろった分だけ、変更前の28日と、直していない同じ種類のページ (対照) を並べる。対照も同じだけ動いていれば施策の効果と書かない。ランキングの題の変更を本番へ出した週は `data/gsc/growth-pages.json` の `rankingReleasedAt` に反映日を書く。記事の公開日は原稿が消えた日から自動で取る。
ランキングの関連記事の選び方を変えた後の週は、`npx tsx --tsconfig apps/web/tsconfig.json apps/web/scripts/audit-ranking-related-articles.ts` で、関連記事が無いランキングの数と週ごとの表示・クリックを確かめる。

## Phase 2: 差分分析

1. current-weekのcheckboxとgit/R2/snapshot証拠を突合する。
2. Must / Should / Couldごとに完了・未完了・計画外を分ける。
3. KPI変化は同じ定義・同じ期間のsnapshotだけで比較する。
4. effect判定が必要な施策は`.claude/rules/evidence-based-judgment.md`に従う。
5. 未完了は削除せず、次週へ渡す理由とownerを記録する。Mustの達成数は「Must N/M」の形で書く（週次メトリクスIssueの連続未達計測がこの形を読む）。Mustの結果表は1行1件で「| Must N | <タスク> `<主ID>` | <S/M/L> | **未達** / 完了 | <証拠> |」の形にする（DG082が未達行の主IDを読み、次週計画の再掲を止める）。2週連続で残ったMustは、申し送りに分割案か降格を書く。申し送りの各項目は末尾に「→ 振り分け: <カード ID / EXP-NNN / #Issue / 定常 / 見送り (理由)>」を書く（2026-W40 から必須。正本 `.claude/config/review-wiring.json`。カード ID は backlog / improvements に実在するもの、行き先が無ければ先にカードを起票する）。
6. search-growth候補は最大3件（technical/blocker、acquisition/content、measurementを原則各1件）だけ審査する。
7. CTR候補はpage×query、現行title/content、past effectを確認する。大量title書換えを提案しない。
8. 候補は人間承認前に改善バックログへ追加しない。search-growth候補のWIP（approved / in-progress）は5以下を守る（`triage.mjs` の `WIP_LIMIT`。improvements.md全体の上限10件とは別）。
9. gsc/coverage/inspectionがfreshで候補がある週は、最大3件を審査し、最低1件を`search-growth:approve`または`search-growth:dismiss`で記録する。採用を強制せず、採用しない場合もdismiss理由を残す。
10. KPIツリーを判定する（`LATEST.md` の「KPI ツリー」節、正典は事業戦略 §1.1）。今月の重点レーンのKPI（★）は、今週の値・4週前（窓が重ならない週）との比較・ぶら下がる施策を書き、動いた/動かなかったを1文で判定する。値が `not-connected` / `missing` / `stale` / `degraded` のKPIは0と読まず、理由を書いてBlockersに入れる。ガードレールが悪化した週は、重点に関係なく是正を次週Mustの候補にする。
11. 施策の配線を確認する。「重点レーンのKPIなのに施策が0件」「KPI未接続」「active上限超過」が出ていれば、申し送りに対処（施策の起票・降格・判定）とIDを書く。
12. 🔴 の着手順を確認する。週次メトリクス Issue の「サイクルの健全性」節 (DG083 の行) で、🔴 の上位 3 枚 (オーナー作業を除く) がこの週の Must に入り、どこまで進んだかを 1 枚 1 行で書く。
    上位が 2 週続けて進まなければ、申し送りに「分割する・順番を入れ替える・🟡 へ下げる」のどれかを理由付きで書く (並び替え自体は月次計画か、オーナーの判断)。

## Phase 3: 記録

**年末の確認**。週次監査 `growth-track` の記録と `npm run growth:track` を確認。期限超過・7日以内の全件は `npm run -s growth:track -- --all` の期日順で確認する。週報に対象期間、欠測、前回からの判断、見送り理由、次の確認日を書く。収益差は重ならない28日で比較する。各担当の原票を確認し、判断が変わった番号だけ [記録手順](../../../../apps/admin/README.md) に従い追記する。改善施策の状態変更は従来通り improvement-triage。12月31日は未実装、公開待ち、年明けの検証を区別して記録する。

`reference/runbook.md`の「出力フォーマット」を使い、次を含める。

- 計画 vs 実績
- 成果ハイライト
- 開発・コンテンツ実績
- NSM（週次収益）/ GA4 / GSC / SNS
- KPIツリー（重点KPIの今週値・非重複比較・判定、ガードレールの悪化、判定不能のKPIと理由、施策の配線状況）
- 🔴 の着手順（上位 3 枚の今週の進み具合と、止まっている理由）
- 計測→記録→改善サイクル（回遊率・業務文脈の着地・Phase 0b で閉じた/更新した施策・オーナー作業）
- 同節のGSC技術是正（作業対象週の修正/本番反映と、観測日時付きのGoogle検証状態・残カードID・次回確認日・証拠。検証開始を合格や登録済みと扱わない）
- search-growth候補（期間・証拠・制約・承認待ちを明記）
- 課題、繰り返しパターン、学び
- 来週への申し送り
- 参照したsnapshot / backlog ID / file
- 実行中の実験、開始ゲート、計測欠損、Go/Pivot/Stop判断
- Kindle 既刊の売上 (販売台帳。未計測を 0 にしない)
- note画像資産 (docs/31 の追跡ファイル数・公開 R2 の欠落。違反があれば契約番号と該当記事を示す。正典 `.claude/rules/note-image-assets.md`)
- 教材の展開 (展開先ごとの未着手数と前週差。増えた展開先の担当)
- noteカード表示（検査記事数・ブラウザで確定した空白カード数・余分な空段落数・未確認カード数・影響記事数・取得/ブラウザ検証失敗数・新規/継続/解消。検証失敗があれば解消数は判定不能として扱う。詳細は `data/note/card-visibility-latest.json`）
- ページUI週次確認（監査日、レビュー状態、読んだ切り出し / 読むべき枚数と読み残し画面、agent 指摘件数、新規の機械検出件数。詳細は `data/page-quality/metrics/ui-review-latest.json`）

恒久的な失敗知見だけを`/knowledge`へ渡す。改善施策statusの更新は`improvement-triage`へ渡す。
`.claude/todo/weekly.md`はレビュー中に書き換えない。

保存後に接続ゲートを実行する。

```bash
node .claude/scripts/gsc/audit-operations-cycle.mjs --stage review --week [YYYY-Www] --write --strict
```

FAILが残る場合はレビューを「完了」と報告せず、出力された次アクションをBlockersに残す。

続けてレビューの契約 (必須見出し・申し送りの振り分け・期限) を検査する。同じ検査が docs:check (DG084) と
毎朝の `review-cadence-guard.yml` でも走る。error が残る間は完了と報告しない。

```bash
node .claude/scripts/management/check-review-cadence.mjs
```

### 自動アラートの回収

開いている自動アラート Issue (label `auto-generated`) を 1 件ずつ見て、**Issue のコメントに**
「→ 振り分け: <カード ID / EXP-NNN / #Issue / 見送り (理由)>」を付ける。直したならその場で閉じる。
行き先が無いものは先に backlog へカードを起票してから振り分ける。本文は各 workflow が毎回書き換えるのでコメントに書く。
14 日を過ぎて振り分けの無いアラートが残る間は完了と報告しない (同じ検査が毎朝の `review-cadence-guard.yml` でも走る)。

```bash
node .claude/scripts/management/check-alert-triage.mjs
```

### Muse の週次提案の取り込み

Muse (Meta の AI エージェント。GSC・GA4・AdSense に読み取り専用で接続) が毎週月曜に、AdSense を中心に収益 10 倍へ向けた打ち手を決め、
label `muse-weekly` の Issue を起票する (2026-12-14 オーナー決定)。Issue は受け口で、正典は backlog のカードにする。無人でも行う。

```bash
gh issue list --label muse-weekly --state open --json number,title,body
```

1. 打ち手ごとに、先に backlog を ID・領域で検索し、同じ原因・同じ領域のカードがあれば 1 行追記する。無ければ `todo-standards.md` の
   書式でカードを起票する (迷えば 🟡。本文に `#<Issue>`・次・完了条件)。KPI と目標値を持つ施策なら `improvement-triage` で improvements へ渡す。
2. Muse の数字は証拠として扱わない。`data/adsense/LATEST.md` などの記録と照らし、食い違えばカード本文にその差を書く。
3. `gh issue comment <番号> --body "→ 振り分け: <カード ID / 見送り (理由)>"` を付けて閉じる (採ったものは `--reason completed`、見送りは `"not planned"`)。
4. 振り分けの行には行き先の語 (カード ID・EXP-NNN・#Issue・定常・見送り (理由)) だけを書く。「直した。…」のような経過の文は別の行に書く
   (2026-12-14〜19 に経過の文を振り分けの行に書いた 10 件が、行き先の誤りのまま開いて残った)。
5. 最後に `node .claude/scripts/management/check-alert-triage.mjs` を実行し、「Muse の週次提案の取り込み」の行き先の誤りと未振り分けが 0 であることを確かめる。
   取り込まずに 7 日 (`review-wiring.json` の `museIntake.staleDays`) を過ぎた提案は、毎朝の `review-cadence-guard.yml` が Issue で知らせる。

## Phase 4: 次週計画

レビュー保存後、ユーザーの依頼範囲に週次計画が含まれる場合だけ`/weekly-plan`を実行する。
レビュー単独依頼で計画まで勝手に作らない。

## Gate

- `node .claude/scripts/management/check-alert-triage.mjs` が exit 0 (自動アラートと Muse の週次提案の両方)。無人の実行でも省かない。実行できなかったら完了と書かず、理由を書く。
- review fileのweek、snapshot期間、参照pathが一致する。
- KPIはfinalized7d、候補はrolling28dという用途が明記されている。
- 重点レーンのKPIすべてに判定か判定不能の理由があり、rolling28dを隣接週と比べていない。
- 実測の無い数値・効果・完了を記録していない。
- GSC画面監査・是正証拠を参照し、作業実績の週とGSCの観測期間を分け、Google検証中/未取得を残カードIDで申し送っている。
- search-growth候補は最大3件で、未承認候補を`.claude/todo/improvements.md`へ自動追加していない。
- current-weekの未完了項目を申し送りへ反映している。
- 判定日を過ぎたマスが、実測で更新されているか、判定不能の理由つきで残っている。
- KPI ツリーが metrics.json と一致し、未計測・手動・部分計測を区別している。
- GSC証拠がfreshで候補がある場合、approve/dismissが最低1件記録されている。
- 保存先が`data/reviews/weekly/YYYY-Www.md`である。
- `check-review-cadence.mjs` が error 0 (必須見出し・申し送りの振り分けを含む)。
- `npm run weekly:audits` の要約表 (全監査の結果) をレビュー本文に載せ、❌ / ⏱ の監査に行き先 (Blockers・カード ID) がある。

## Output Contract

chatは`Week | Saved review | Key result | Blockers | Unmeasured`の1表、各セル2行以内。
