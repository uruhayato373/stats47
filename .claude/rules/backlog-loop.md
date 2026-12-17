---
paths:
  - ".claude/scripts/backlog-loop/**"
  - ".claude/{state/backlog-loop,skills/management/process-backlog}/**"
  - ".claude/config/backlog-routing-policy.json"
  - ".github/workflows/backlog-*.yml"
  - ".claude/agents/{backlog-processor,backlog-solver-hard,todo-curator}.md"
---
# バックログ自動処理ループ (backlog-loop) 標準

`.claude/todo/` のバックログを自動で消化し、完了エントリを削除し、失敗から学習して
モデル割当まで自己調整するループの**単一ソース (SSOT)**。class 定義・completion gate・
安全境界はここが正典で、agent / skill / workflow は参照のみ。

> **背景 (2026-08-17 新設)**: バックログを消化する自動ループが無く、消化は人間が
> `weekly.md` へ引き取る運用に依存していた (W33 の週次振り返り自身が
> 「Must に置けば進み、Should 以下だと進まない」と記録)。さらに 05 の 52 件には
> 「機械チェックで再発防止できるもの」「テストで固定できるもの」「単なる勘違い」が混在し、
> 対話セッションがそれらに手こずっていた。原因は実行力ではなく**トリアージと学習の欠落**なので、
> 分類を一級市民にして分類ごとに決まった gate を通す。

---

## 1. SSOT 構造

| データ | 置き場 | 役割 |
|---|---|---|
| **真実源 (処理対象)** | `.claude/todo/backlog.md` (v3-unified カード。構文の正典 `todo-standards.md`) | 何を処理するか。完了は**行削除** |
| **routing policy** | `.claude/config/backlog-routing-policy.json` | class → model / effort / maxAttempts / 委譲 / 反映方法。数値はここだけ |
| **ledger (証拠と学習の原資)** | `.claude/state/backlog-loop/ledger.json` | 1 件 1 レコード upsert。**完了して行を消した後も証拠が残る** |
| 純関数 | `.claude/scripts/backlog-loop/{parse-backlog,queue,ledger,verify,local-runtime}-core.cjs` | I/O を持たない。テストが実ファイルに依存しない |
| CLI | 同ディレクトリの `*.mjs` | queue 生成 / outcome 記録 / verify |

**improvements (改善バックログ) は対象外**。`improvement-triage` の排他 write で、effect 判定は
effect-verdict エンジンが持つ。backlog-loop は読み取りもしない (verify が禁止パスとして弾く)。

---

## 2. class と completion gate (行削除の必要条件)

**gate を通していないエントリは削除できない。** verify が「消えた ID ⇔ ledger の
`gate.pass=true` な completed attempt」を突合し、欠けたら run を落とす。

| class | model | gate (実際に実行して記録する) | 反映 |
|---|---|---|---|
| `mechanical-gate` | sonnet | 新 checker/test が clean pass + **わざと壊すと fail する** red-green 証拠 + `check-checker-wiring` 配線 | direct-push |
| `test-fix` | sonnet | 再現テストが**先に red だった**記録 + 修正後 suite green | direct-push |
| `misconception-close` | sonnet | エントリ記載の再現手順を実行した「起きない」ログ + コード読解による理由説明の**2 証拠**。片方だけなら `deferred` | direct-push |
| `impl-small` | sonnet | エントリの `完了条件` コマンド green + diff が `scope` 内 | direct-push |
| `impl-large` | **fable** (委譲) | エントリの完了条件。**1 run 1 attempt**、未達なら行は残す | draft-pr |
| `indicator-expansion` | fable (委譲) | e-Stat 実在検証 → config → `validate:config` / `validate:years` green | draft-pr |
| `inbox-triage` | sonnet | タグ・ID の無い分類待ちカードへ ID 採番 + タグ行付与、または削除条件該当の確認 | direct-push |
| `stale` | (機械) | `todo-standards.md` の削除条件に機械的に該当 | direct-push |
| `needs-owner` | — | **削除もタグ変更も不可**。週次 Issue へ surface のみ | surface-only |

🟣 判断待ちのカードと `[実行:対話/ユーザー/windows/別環境]` のカードは `queue-core.cjs` の
`preClassify` が**機械的に** `needs-owner` へ固定する。モデルに判定させない — 判定させると
「owner 待ちをモデルが勝手に進める」余地が残る。`[進行中]` のカードは触らない。
`[検証:cmd]` があれば completion gate の第一候補として queue 出力に載る。

---

## 3. 学習とモデル選定

### 二層構造

モデル割当は「agent frontmatter の静的既定」と「キューによる動的上書き」の二層
(`build-remediation-queue.mjs` が GSC 上位を opus critic に傾ける実装と同型)。CI の run 本体は
`--model sonnet` 固定なので、**上位モデルは Agent tool の委譲でしか使えない**。

### escalation は sonnet → fable → 人間で止める

`policy.escalation` の ladder に **opus を入れない**。難物を無限に上位モデルへ投げると
コストだけが増えて学習が起きない。fable でも失敗したら `needs-owner` として人間へ返す。

未知の class をモデルが名乗った場合は **fable ではなく安い側へ倒す** (`routeFor` の fallback)。
モデルが分類名を作って自分の予算を広げられないようにする。

### policy 更新のガード

週次の `update-routing-policy.mjs` は ledger + `claude-usage/history.csv` の実測から
class×model の成功率を出し、`guards` を通ったときだけ policy を書き換える。

| guard | 意味 |
|---|---|
| `minSamples` | 標本がこれ未満なら**変更しない** (effect-verdict の「判定不能は pending に留める」と同じ思想) |
| `windowDays` | 集計窓 |
| `demoteIfSuccessRate` | これ以上の成功率なら 1 段安いモデルへ降格 |
| `promoteIfSuccessRate` | これ未満なら 1 段上へ昇格 |

**リポジトリ全体の agent frontmatter `model:` 変更は自動でやらない。** 実測を添えた提案 PR
までで、人間が承認する (誤った降格が全 agent の品質に波及するため)。

---

## 4. 安全境界 (構造的に不能にしてあるもの)

| 禁止 | 何が止めるか |
|---|---|
| ゲート未実行での完了宣言 | `record-backlog-outcome.mjs` が `completed` に `--gate-commands` + `--gate-pass` を必須化 |
| gate 証拠なしの行削除 | `verify-backlog-run.mjs` が exit 1 |
| **completed と記録したのに行が残る** (順序を逆にする) | 同上。この run は push まで到達しないので、**実装差分も ledger もまとめて破棄される**。だから prompt は「消してから記録する」順序で、消せなければ `deferred` に落とす (2026-08-20 に 16 分・$16.21 を失った) |
| 処理対象外の ID を巻き込む削除 | 同上 (`removal-out-of-queue`) |
| ledger の直接編集 | CLI 経由のみ (agent の禁止事項に明記)。直接編集は証拠の捏造 |
| 並行した記録で先の記録が消える | `record-backlog-outcome.mjs` がロックファイルで 1 プロセスずつに絞り、一時ファイルからの rename で書く |
| 結果を 1 件も記録しない run が成功になる | `verify-backlog-run.mjs` が exit 1 (一部だけの記録漏れは警告)。2026-12-13 に 2 件とも記録を拒否されたまま成功になった |
| 緑なのに 1 件も閉じない run に気づかない | `verify-backlog-run.mjs` が閉じた件数を出し、0 件なら警告を付ける。実績は run の番号で `/plan/status` に数える |
| 割当表に無い class の記録 | 同 CLI が `backlog-routing-policy.json` の `classes` に無い名前を拒否する |
| improvements / memory / learned への write | verify の `FORBIDDEN_PATH_PATTERNS` |
| `.env` 等の秘密 | 同上 + workflow の `disallowedTools` |
| owner 待ちの自動処理 | `preClassify` が needs-owner へ固定 |
| **実行タグの書き忘れで CI に閉じられない案件を拾う** | `local-runtime-core.cjs` が本文から**ローカル端末依存**を検出して needs-owner へ回す (明示の `[実行:sweep\|機械]` 宣言は override)。詳細は §4.6 |
| deploy / 本番 R2 push / force push | workflow の allowedTools に含めない |
| **ループが自分の権限・予算を広げる** (`.github/` / routing policy への write) | verify の `FORBIDDEN_PATH_PATTERNS`。workflow を書き換えられると allowedTools・許可パス・timeout・モデルを自分で緩められ、他の全ての制約が意味を失う |
| 暴走 (1 run で大量処理) | `policy.limits.maxItemsPerRun` |
| 同じ案件の無限リトライ | quarantine (連続失敗 `quarantineThreshold` 回で除外・成功で即復帰) |
| 検証前の push | workflow が verify → リポジトリゲート → push の順で、途中で落ちたら 1 バイトも push しない |

---

## 4.5 CI ループ (`backlog-loop-daily.yml`・週 1 回)

**経緯**: 2026-09-27 にオーナー判断で日次の自動実行 (JST 01:30) を止めた。理由は、優先順位と無関係なカードが上から無人で
処理されたこと。2026-11-14 に、選び方を直したうえで週 1 回 (日曜 01:30 JST・土曜の週次レビューの後) の再開をオーナーが承認した。
GitHub 側の有効化 (`gh workflow enable backlog-loop-daily.yml`) はオーナーの操作で、main に出るまで新しい schedule は効かない
(年間計画のカード `BACKLOG-LOOP-WEEKLY-ENABLE-01`)。

**対象と順番** (`queue-core.cjs`。確認は `node .claude/scripts/backlog-loop/build-backlog-queue.mjs --dry-run`):

- 対象は、`[実行:sweep]` か `[実行:機械]` を宣言し、`[待ち:X]` が 1 つも無く、`[進行中]` でも 🟣 でもないカードだけ。
  待ちのあるカード・対話のカード・年間計画 (`annual.md`) のカードは処理しない。
- 前回 `skipped`・`deferred` で記録し、その後カードに日付つきの追記が無いものは選ばない。理由は queue の「除外」と `/plan/status` に出る。
  失敗に数えないので隔離されず、閉じられない先頭の 2 枚を毎週選び続けていた (2026-11-28〜12-13 の 3 回で解消 0 件)。
  着手できる状態にしたら `npm run backlog -- observe` で書けば、次の回から戻る。対話でしか終えられないなら `update <ID> --executor 対話`。
- 並び順は、種類が不具合 → 今月の重点領域 (`monthly.md` の `focus_domains`) → tier (🔴→🟡→🟢) → 起票日の古い順 → ID。
  選んだ理由は queue の `selection.reason` に入り、実行役が ledger の evidence の先頭に書く。
- 重点領域が読めないときは警告を出す (黙って全部を重点外にしない)。

無人で回す場合の本体。`.claude/prompts/ci/backlog-loop-routine.md` を sonnet に渡し、
**verify → リポジトリゲート → push** の順で進む。どこかで落ちたら push しない
(作業は次回へ繰り越す)。契約は `__tests__/backlog-loop-routine.test.cjs` が静的に固定し、
各 assertion が自分の変異で発火することを実測してある。

| 項目 | 値 | 理由 |
|---|---|---|
| 枠 | `30 16 * * 6` (日曜 01:30 JST・週 1 回。2026-09-27 まで日次 `30 16 * * *`) | blog / ai-content と同じ Max 枠を共有するので実時間で重ねない |
| 件数 | 2 (timeout 60 分) | 予算式 `(固定 15 + 件数 × 15) × 1.25 ≤ timeout`。**件数より枠で増やす** (ai-content が limit 10 で timeout に当たり 0 件になった実測がある) |
| run 本体のモデル | sonnet 固定 | base-action の `--model` は run 全体に効く。難物だけ Agent tool で `model: fable` へ委譲する |
| draft-pr class | この run では着手しない | `impl-large` / `indicator-expansion` は `skipped` で記録 (quarantine を増やさない) |

**自動起票されるカード**: `GSC-COV-*` は `.claude/scripts/gsc/sync-coverage-backlog.mjs` (GSC の日次・週次 CI) が
是正キューの「判断が要る pending」から起票する (action ごとに 1 枚・10 URL まで・`[実行:sweep]`)。gate は
`build-coverage-queue.mjs --assert-handled <batch>`。成果物が是正キューへの `--mark-*` なので、commit 対象に
`data/gsc/coverage-remediation` を含める。手順の正典は `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md` Phase 4。
`UI-FIX-*` は週次のページ品質監査 (`quality-suite-weekly.yml` の page-quality job) が `.claude/scripts/page-quality/ui-findings.ts --sync` で
UI 指摘キューの pending から起票する (ページの種類ごとに 1 枚・10 件まで・`[実行:sweep]`)。gate は
`ui-findings.ts --assert-handled <batch>`、commit 対象に `data/page-quality` を含める。正典は
`.claude/rules/page-quality-standards.md`「UI 指摘のループ」。

cloud セッションは `actions:write` が無く dispatch できないため、
`data/backlog-loop-requests.json` を develop へ push する経路も持つ (request は成否によらず消費する)。

---

## 4.6 ローカル端末依存の検出 (実行タグの書き忘れを機械で拾う)

`[実行:]` タグは人が手で書くので**書き忘れる**。書き忘れると loop がそのカードを拾い、
**3 回失敗して quarantine するだけ**で終わる (CI 3 run + 日次枠 3 日分の損失)。
2026-08-17 に 2 件実際に起きた (旧 status 制時代) — `ASP-CONTINUITY-01` (A8 の永続 Playwright
プロファイル) と `PERF-LOCAL-NAV-01` (同一端末の before/after 実測)。どちらも要件は本文に書いてあった。

`local-runtime-core.cjs` が本文を見て、実行タグが無くても
**ローカル端末依存を名指ししていれば needs-owner へ回す**。人が見て ①`[実行:windows]` 等を
タグに書く ②CI で閉じられる部分を切り出す のどちらかを選ぶ。**`[実行:sweep|機械]` の明示宣言が
あるカードにはこの backstop を通さない** (宣言は人間の判断による override)。

### 何を見て、何を見ないか (実測で決めた)

| シグナル | 採否 | 実測 (56 エントリ) |
|---|---|---|
| Playwright 永続プロファイル / browser-use / 手動ログイン / 同一端末 / launchd | **採用** | 既知 2 件に発火・非 blocked 集団の誤検知 0 |
| `.github/` への言及 | **却下** | 非 blocked 6 件に発火。大半は「検証コマンドが `.github/scripts` にある」文脈で作業自体は packages 内 |
| 「デプロイ」「本番反映」 | **却下** | 完了条件に「デプロイ後に実測」と書いてあるだけのエントリを巻き込む |
| 「オーナー判断/承認」 | **却下** | blocked 集団への recall が 15 件中 2 件・非 blocked にも発火 |

**owner 承認待ちと `.github/` 禁止パスはこの検出器の担当外。** 文面から機械的に判別できないと
実測で分かったものを「一応入れておく」と、誤検知を出すゲートになって運用で無効化される
(`unit-semantics-standards.md` §5)。**この検出器はローカル端末依存だけを保証する** —
それ以外の外部要因は依然として人が `[実行:]` タグに書く。

### ゲート自体の検証

`__tests__/local-runtime-core.test.cjs` が両方向を固定する。①既知 2 インシデントで発火 ②却下した
シグナル (`.github/` / デプロイ / オーナー承認) では発火しない。パターンを 1 つ潰すと①が、
却下シグナルを足すと②が落ちることを実測済み。

> **テストファイルは glob で拾う** (`npm run test:backlog-loop`)。以前はファイル名を
> 列挙していたため、**新しいテストを足しても走らなかった** (この検出器を追加したときに実際に踏んだ)。

---

## 5. 運用

```bash
# キューを見る (何が選ばれるか)
node .claude/scripts/backlog-loop/build-backlog-queue.mjs --limit 3
node .claude/scripts/backlog-loop/build-backlog-queue.mjs --json   # agent 用

# 1 件処理したら記録する (completed は gate 証拠が必須)
node .claude/scripts/backlog-loop/record-backlog-outcome.mjs \
  --id <ID> --class <class> --outcome completed --model sonnet \
  --gate-commands "npm run type-check,npm test" --gate-pass --evidence "..." \
  [--follow-ups <残件の新ID>]

# 文章に引用符やバッククォートが入るときはファイルで渡す (キーはフラグ名)
node .claude/scripts/backlog-loop/record-backlog-outcome.mjs --input .local/ci/outcome-<ID>.json

# 最後に必ず通す
node .claude/scripts/backlog-loop/verify-backlog-run.mjs --base <開始時HEAD> --queued <ID,...>

# テスト
node --test .claude/scripts/backlog-loop/__tests__/*.test.cjs
```

**閉じた結果として小さい残件が出たら `--follow-ups <新ID>` で名指しする。** verify はエントリの
新規追加を既定で落とす (仕事の捏造を止めるため) が、ここで名指しした ID だけは通す。名指しは
**gate を通した completed attempt** にしか効かず、今回の処理対象 (`--queued`) 外のエントリが
宣言したものは流用できない。残件を闇に葬るのも、巨大なエントリのまま残すのも避けるための逃げ道。

run が赤いときは Step Summary の `[permission 拒否]` 節を先に読む。tool と対象まで出るので「何を触ろうとして弾かれたか」が分かる (件数だけだった頃は原因を確定できなかった)。

quarantine されたエントリを戻すには、原因を潰したうえで 1 度 `completed` を記録する
(`failCount` が 0 に戻り次の run から queue に復帰する)。理由は ledger の
`quarantine.lastReason` に残っている。

### Slack 通知 (送信はオーナーが webhook を登録し、自動送信を承認してから)

`notify-slack.mjs` が判断の依頼・週次の報告・優先段 🔴 の不具合・ログイン切れ (同じ週に 1 回) を一方向に知らせる。Slack は正本にしない。送るのは題名・ID・期日・件数だけで、
金額・連絡先・鍵・直っていない弱点を含む題名は ID だけにする。組み立ては `packages/ops/src/management/backlog-notify.mjs`。

1. Slack に `#stats47-判断待ち`・`#stats47-週次報告`・`#stats47-障害` を作り、それぞれに Incoming Webhook を作る (オーナー)。
2. 定期処理を動かす Mac のキーチェーンに、`security add-generic-password -U -s stats47-measurement-slack-incidents -a webhook -w` (`decisions`・`weekly` も同じ形) で URL を登録する。
   環境変数 `SLACK_WEBHOOK_DECISIONS`・`SLACK_WEBHOOK_WEEKLY`・`SLACK_WEBHOOK_INCIDENTS` があればそちらを使う。git・チャット・カードに書かない。
3. `node .claude/scripts/backlog-loop/notify-slack.mjs` で案を見てから `--send` で 1 回送る。
4. 続けて使うなら、毎日の定例 (`packages/ops/src/daily-task/daily-task.mjs`) に `--send` の段を足す。毎日の定例は外へ書き込まない約束 (2026-11-30 オーナー承認) なので、足す前にオーナーの承認を取る。
   Mac の通知・Issue・管理画面との分担は `docs/01_技術設計/07_Playwright認証プロファイル.md`「通知の役割」。

未設定の種類は飛ばして正常に終わる。判断と障害は最大10件ずつに分け、届いた明細だけを1通ごとに `.local/slack-notify/sent.json` へ記録する。失敗した分は次の回に送る。同じIDでも起票日が変わったら再通知する。

---

## 6. 役割分担

| 工程 | 担当 |
|---|---|
| 分類 + 軽作業 class の実処理・行削除 | `backlog-processor` (sonnet) |
| impl-large / indicator-expansion / escalated | `backlog-solver-hard` (fable・1 起動 1 件) |
| e-Stat 実在検証 / 観測値投入 / R2 push | `estat-researcher` / `data-ingester` / `r2-publisher` |
| improvements (改善バックログ)・effect 判定 | `improvement-triage` (排他・本ループは触らない) |
| memory / learned への記録 | `knowledge-curator` (排他・本ループは Issue で候補を出すのみ) |
| deploy | 人間の明示承認 |

---

## 関連

- 純関数とテスト: `.claude/scripts/backlog-loop/`
- policy: `.claude/config/backlog-routing-policy.json`
- カード構文・タグ語彙 (v3-unified の正典): `.claude/rules/todo-standards.md`
- 文書ガバナンス (検査): `.claude/rules/docs-vs-issues.md`
- 実証ベース判定: `.claude/rules/evidence-based-judgment.md`
- 無人 Claude ループの安全契約: `.claude/scripts/backlog-loop/__tests__/backlog-loop-routine.test.cjs`
  (複製元だった ai-content / blog の日次生成ループは 2026-08-21 に削除した。**現在 Claude を
  CI で無人実行するのは backlog-loop だけ**で、枠の重なり検査もこのテストが持つ)
- agent: `.claude/agents/backlog-processor.md` / `.claude/agents/backlog-solver-hard.md`
- skill: `.claude/skills/management/process-backlog/SKILL.md`
