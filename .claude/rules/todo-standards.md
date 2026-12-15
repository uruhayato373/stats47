---
paths:
  - ".claude/todo/**"
  - "packages/ops/src/management/backlog-lib.cjs"
  - ".claude/scripts/backlog-loop/**"
  - "apps/admin/app/plan/**"
  - "apps/admin/components/todo/**"
  - ".claude/agents/{todo-curator,backlog-processor,improvement-triage}.md"
---
# TODO 管理標準 (v3-unified — doboku-note と共通のカード構文・語彙の正典)

`.claude/todo/` の層構成・カード構文・タグ語彙の**単一ソース (SSOT)**。
**この規約は doboku-note と stats47 で共通** (同文コピーを doboku-note
`.claude/knowledge/reference/todo-standards.md` に置く。改訂は両リポへ同じ差分を当てる)。
パーサの単一実装は stats47 = `packages/ops/src/management/backlog-lib.cjs` /
doboku-note = `scripts/lib/backlog-lib.mjs` (admin・CI・検査はすべてこれを使う。別実装を作らない)。

> 背景 (2026-08-18 統一): stats47 は `### [ID]` + `- **status**:` フィールド行、doboku-note は
> tier 見出し + タグ行と、カード構文が完全に別物だった。同じ人間が両方を運用するのに
> 「種類」「実行」の軸が片方にしか無く、管理画面も別設計だった。doboku の v3 スキーマ
> (tier×種類×実行の直交軸・タグ行の機械契約) を共通形とし、stats47 拡張 3 点を両 lib に入れた。

---

## 1. 層モデル (ファイル構成)

| 層 | ファイル | 役割 | ある repo |
|---|---|---|---|
| **バックログ (マスタ)** | `backlog.md` | 優先度・時期を問わず未完了タスクの全量。**唯一の起票先** | 両方 |
| 週間 | `weekly.md` | 今週実行する分 (backlog からの pull コピー = 行き先) | 両方 |
| 月間 | `monthly.md` | 今月の重点とゴール (月初に backlog から pull) | 両方 |
| 年間 | `annual.md` | 時期が来ないと着手できないカードの置き場。`## YYYY-MM` の月見出しの下に、backlog と同じカード構文で置く (doboku は試験カレンダー等の季節構造も置く)。週次・月次計画が期日で引く | 両方 (stats47 は 2026-11-14〜) |
| 改善 | `improvements.md` | **stats47 固有層**。effect 判定つき施策の 6 列テーブル (ID/タイトル/Status/Due/Owner/Metric)。カード構文の対象外で、improvement-triage の排他 write + effect-verdict エンジンが判定を書く。各行のタイトルに KPI ツリーの `[kpi: id]` 必須 (DG079)、`[target:]` 無しと active 上限超過は DG080 | stats47 のみ |

フローは `backlog → 月初 pull → monthly → weekly`。**backlog に置くのは「いま着手できるカード」と「承認・判断・ログインを待つカード」だけ**で、
時期を待つカードは `annual.md`、公開後の観測を待つものは `improvements.md` (stats47) に置く (§3 の `[待ち:X]`・§5)。週次・月次計画はカードの ID を参照し、
本文・status を複製しない。**完了 = カード (行) の削除** — 記録は git 履歴が持つ。
完了サマリ・経緯 prose をバックログに書かない。

## 2. カード構文

```markdown
## 🔴 高 — 今月中に着手したい

### [FEAT-EXAMPLE-01] タスク名
タグ: [収益化] [種類:不具合] [実行:sweep] [検証:npm test] [起票:2026-08-01] [期日:2026-08-31]

本文 (次・完了条件・禁止など自由記述)。
```

- `## 🔴/🟡/🟢/🟣 …` = tier セクション。**セクション外の `###` はカードにならない**
  (orphan として検査が error にする)
- `### [ID] タスク名` = カード。`[ID]` は **stats47 では必須** (backlog-loop の ledger / verify が
  ID で結線するため。形式 `^[A-Z0-9]+(-[A-Z0-9]+)+$`)、doboku では任意
- 見出し直下の `タグ:` 行が機械契約。本文が始まる前の 1 行だけ読まれる
- コードフェンス内の `##`/`###`/`タグ:` は本文として扱われる (構造に化けない)

## 3. タグ語彙 (両リポ共通)

| 軸 | 語彙 | 意味 |
|---|---|---|
| **tier** (見出し) | 🔴 高 / 🟡 中 / 🟢 低 / 🟣 判断待ち | 緊急度のみ。🔴🟡 は実行待ちの列、🟢 は戻す条件を本文に書いた候補で、30 日超の滞留には数えない。(stats47) 🔴 は今月の重点で今月着手するものと損失の出ている不具合に限り上限 10 枚、起票 30 日超の未着手 🔴 は月次計画で 🟡 へ下げる (DG081)。**🟣 は「やるかどうかの意思決定が未了」であって、ユーザー作業待ちの置き場ではない** (待ち先は `[実行:]` が表す) |
| **カテゴリ** (先頭の裸 token) | コンテンツ品質 / UI・UX / 収益化 / エージェント・SSOT / SNS・マーケ / インフラ・計測 | ドメイン |
| **`[種類:X]`** | 不具合 / 改善 / 意思決定 / 制作 / 定期 | tier・カテゴリと直交する軸。決定規則は §4 |
| **`[実行:X]`** | sweep / 機械 / 対話 / ユーザー / windows / 別環境 | 誰が完了まで持てるか。自動処理が単独で回せるのは `sweep`・`機械` のみ |
| `[検証:cmd]` | 任意 | 完了を判定できる決定的コマンド (自動処理の gate 第一候補) |
| `[起票:YYYY-MM-DD]` | 任意 | 鮮度測定 |
| `[期日:YYYY-MM-DD]` | 任意 | 期限。超過は admin がバッジで出す |
| `[領域:X]` | **stats47 のみ**。タグに書く表示名の正本は `data/business/domains.json` の label (領域ごとの構えは `data/business/domain-stances.json`) | 領域と構え (収益までの流れの上の所属)。月次 `focus_domains`・週次 Must との整合を `strategy-lanes.cjs` が検査 (DG074〜078)。未設定は集計 warning |
| `[Codex候補]` | flag | バルク処理向き |
| `[進行中]` | flag | 作業中 (人または別 run)。**自動処理はこのカードに触らない**。(stats47) 待ちの無いカードで同時に 3 枚まで (DG095)。作業を止めたら外す |
| **`[待ち:X]`** | 承認 / 時期 / 観測 / ログイン / 判断 (複数可) | いま着手できない理由。**無ければ「いま着手できる」**。`承認` = 公開・本番反映・正本の上書きなど、オーナーの可否を待つ (週次レビューでまとめて可否を取る)。`時期` = 期日が来るまで着手できない (置き場は `annual.md`・`[期日:]` 必須)。`観測` = 変更は済み、判定日・確認日を待つ (`[期日:]` 必須。置き場は `annual.md`。KPI と目標値を持つ施策の効果判定は stats47 では `improvements.md` の `effect/pending`)。`ログイン` = サービス側の制約で人の操作が要る (2 段階認証・税務・銀行・規約同意・毎回ログイン)。保存済みセッションで足りる操作には付けない。`判断` = 本文に選択肢があり、決まれば着手できる (やるかどうか自体が未決なら tier を 🟣 にする) |

- 未知のタグキー・語彙外の値は検査が error にする (パースは寛容・リントは厳格)。
- タグ無し / `[実行:]` 無しのカード = **分類待ち**。検査がファイル単位の集計 warning で
  surface し、curator (stats47 = `todo-curator` / doboku = `backlog-curator`) が漸次付与する。
  起票時に迷ったら tier は 🟡 に置き、タグは後から足してよい (起票の摩擦を上げない)。

## 4. 種類の決定規則 (上から順に、最初に当たったものを採る)

1. 期日で反復発火するか (毎週・毎月・四半期) → `定期`。**これが付いたら backlog に置くべきでない合図**
   (backlog は「いつかやる」のマスタ。反復は monthly/weekly か定期 checker の担当)
2. 成果物が「決めたこと」そのもので、決まるまで着手できないか → `意思決定`。**このとき tier は 🟣**
3. 約束・仕様に対して現状が壊れている／欠けているか → `不具合`
4. 新しい成果物 (記事・図・書籍・投稿・商品) が増えるか → `制作`
5. それ以外 (動いているものをより良くする) → `改善`

選定の優先順は**不具合が第 1 キー・tier が第 2 キー** (今も損失が出ているものを先に出す)。

## 5. 残す条件と削除条件

- 完了、撤退、superseded は**カードごと削除**する。履歴は git、効果の詳細は improvement log を参照。
- レビュー由来のカードには「次または実行順」「停止条件または禁止事項」「完了条件」を本文に付ける。
  恒久知識は rules・strategy・コード近傍 README へ移し、経緯を複製しない。
- stats47 の分類済みカードは本文に ``- **担当工程** [S] `担当名` 検証できる作業1つ`` を書く。レビュー用の「引継ぎ」があるときはそちらを使い、併記しない。S は単一の照合・再現、M は複数資料を使う検証・小改修が目安。どちらも最初の工程だけ。担当は初回の確認先。実行権限、承認、着手の事実を表さない。
- 対象指定のない対話では `npm run backlog:next` で、着手可能な先頭1件を選ぶ。上位一覧は `npm run backlog:next -- --limit 5`。その都度原票から計算し、前の会話、終了メモ、引継ぎの有無、週次の候補枠は選定に使わない。明示したID・対象範囲や進行中の依頼は尊重する。
- 実行前に原票の依存・停止条件と作業状況を照合する。作業登録の `--task` は原票IDを使い、稼働中の同じIDを重ねて取らない。完了は §6、待ちが判明したら理由と解除条件を原票に戻す。複数件の依頼では毎回選び直す。候補がなければその旨を伝え、待ちを勝手に外さない。
- `npm run backlog:waits -- board` は全体、`--ready` は対話で着手できる候補、`--aged` は DG093 の対象。待ち・外部・自動・進行中・隔離・凍結領域の通常案件・判断/低・未分類は対話候補から外す。未分類は todo-curator が原票を読んで補う。担当を付けても30日超の未着手を監視する。保留の条件、期日、担当工程は現状と突き合わせて直す。既存の承認を他の工程へ流用しない。
- 対話用の並びは不具合、優先段、期日到来、今月の重点、検索機会、30日超、領域台帳の順番、起票日、掲載順。月次・週次の枠は変えない。検索対象は任意の1行（例 `- **検索対象** /blog/public-phone-count`）。search-growth の当週か前週の新鮮な確定GSC根拠を持つ CTR・順位候補を URL で結ぶ。効果・工数はその評価を使い1 URLで合算しない。評価なしは未判定。候補の承認と効果の確定は各正本で行う。
- 同じ成果は原票に戻す。旧IDは親の `- **統合対象** OLD-ID OTHER-ID` にだけ記し、二重登録を検査する。大きいカードは独立して検証できる順に分け、完了した履歴を除き、各工程で停止・検証する。他の担当が既に持つ工程はIDで参照する。
- レビューの対話引継ぎは、同じ成果の既存カードにまとめ、本文に次の形の行を1つだけ置く。例は
  ``- **引継ぎ** [S] `site-ux-manager` 絞り込み直後の検索結果を再現テストで確認する。``
  担当は `.claude/agents/` の名前。1週以内の1工程（S または M）に絞り、初回確認日はタグの `[期日:]` を使う。
  `npm run backlog:waits -- handoff` はこの行のある原票だけを優先段・掲載順に表示する。自動処理の許可や週次 Must の追加にはならない。
  着手したら進行中を明示する。工程を終えたら検証結果を残し、次の工程に行と期日を更新する。
  本体の完了判定は §6 に従う。観測へ移したら同じ作業を別の台帳で並行管理しない。
- 期日を 14 日超過し、次アクション・担当・再開条件のいずれかが無いカードは削除する。
- **待ちの理由で置き場を分ける (2026-11-14 オーナー決定)**: `[待ち:時期]` のカードは backlog に置かず `annual.md` の該当月へ移し、
  `[期日:]` に再開日を書く。期日が来た週・月の計画が backlog へ戻すか、そのまま実行する。`[待ち:観測]` も backlog に置かない。KPI と目標値を持つ施策の効果判定は
  backlog を閉じて `improvements.md` の `effect/pending` へ別 ID で引き渡し (stats47。`docs-vs-issues.md` の境界 1)、「◯日に結果を確かめる」だけの
  確認は `annual.md` へ移す。日付の決まらない出来事待ち (公表・承認の到着など) は、再確認日を `[期日:]` に書き、来ていなければ延ばす。
  backlog に残っていれば検査が止める (DG090・DG091)。
- 起票から 30 日を超えて、待ちの理由 (`[待ち:X]`) も自動処理の宣言 (`[実行:sweep|機械]`) も無い 🔴🟡 のカードは、検査が件数を警告する。
  着手できるなら計画に入れ、できないなら理由のタグを付ける。
- 🟢 の trigger 待ちは trigger を本文に明記する。単なる「いつかやる」は残さない。
- (stats47) 枚数や滞留の数字を合わせるための削除・起票日の変更・根拠の無い期日の延長をしない。期日を動かすときは `update --reason` に実測・残り・次に見る日の理由を書く。
- 同じ成果を指す親子タスクは、受入条件を持つ親へ統合する。
- (stats47) 改善施策は `effect/pending` の期限まで improvements.md に保持し、判定後は詳細ログへ
  結果を残して行削除する。指標候補は一次統計・都道府県粒度・非重複を確認できたものだけ残す。

## 6. stats47 の担当 (排他 write)

| 対象 | 書き手 |
|---|---|
| `backlog.md`・`annual.md` の起票・観測の追記・変更・統合・見送り | 誰でも `npm run backlog -- …` だけで書く (§7)。分類と棚卸しの担当は `todo-curator` |
| `backlog.md` の**行削除** | `backlog-loop` (CI)。gate 証拠が ledger に要る → `.claude/rules/backlog-loop.md`。加えて週次レビュー (`/weekly-review`) は、本文に完了の証拠 (検証コマンドの結果・PR / commit・読み戻しの確認) があるカードを消してよい (2026-10-26 オーナー決定。backlog-loop が 9/26 から止まり、完了カードが溜まって 1 MiB の上限に達したため) |
| `improvements.md` | `improvement-triage` (排他) |
| `monthly.md` | `/monthly-plan` skill (Write 上書き) |
| `weekly.md` | `/weekly-plan` skill (Write 上書き) |

閲覧は管理画面 `npm run admin` → http://127.0.0.1:4747/plan/backlog (読み取り専用・層タブ + 優先度/種類の
ファセット)。`[実行:]` は自動処理の安全判定として内部に保持し、画面では必要なカードだけ
「確認が必要」「外部作業あり」へ要約する。メニュー上の名前は、backlog = 「やること（未着手）」(計画グループ)、improvements = 「効果の判定待ち」(戦略グループに置き KPI ごとに束ねて表示) である。検査は `npm run docs:check`
(`check-docs-governance.cjs` が backlog-lib で card を検査)。

## 7. 書き込み先の判断 (stats47)

**台帳は手で編集せず `npm run backlog -- <操作>` で書く。** 同時に書いても欠けず、閉じた理由が実行台帳に残る。
使い方は `.claude/scripts/backlog-loop/backlog-file.mjs` の冒頭、選別の判定は `packages/ops/src/management/backlog-intake.cjs` が正本。

| 見つけたもの | 操作 |
|---|---|
| 数回の操作で直せる | その場で直す (起票しない) |
| 既にあるカードと同じ原因 | `search` で探して `observe` (観測日と症状を足す) |
| 独立した完了条件を書ける新しい課題 | `file`。似た題があると止まるので、違いを `--new-because` に書くか `observe` に替える |
| 優先段・期日・進行中・待ちが変わった | `update --reason` (実測か決定) |
| 同じ成果のカードが 2 枚ある | `merge --into 親` |
| やらないと決めた | `drop --reopen-when 日付か条件`。同じ検出は条件が来るまで載らない |
| 終わった | `done` (検証の証拠が要る)。終わったカードの再検出は「再発」として載る |

- 監査の自動起票も同じ選別を通る。検出元ごとに同時に開く枚数は `docs-governance.json` の `todo.intake.maxOpen` で決め、超えた分は検出元のキューに残る。重大な障害は上限も見送りも無視して必ず載る。
- 閉じた ID が理由なしに戻ると DG094 が止める。
- 件数・滞留・達成率は `npm run backlog:waits -- status` と管理画面 `/plan/status` が同じ集計を出す。文書に写さない。

- 単発のバグ修正・機能改修で PR が閉じるものは GitHub Issue (`bug` / `enhancement`) を優先する。
- セッション中に出た未完了タスクは `backlog.md` へカードとして直接起票する (一時ハンドオフ文書・
  受信箱ファイルは作らない。旧 `01_未整理タスク.md` は 2026-08-18 に backlog へ統合)。
- **承認の線引き (2026-11-14 オーナー決定)**。カードに書かれていても別途オーナーの承認を得るもの: 本番デプロイ (main へのマージ)、
  公開 (記事・note・SNS・Kindle) と `isActive` の変更、R2 の正本 (観測値・記事本文・画像の原本など、区分表で `authoritative`) の
  上書きと削除、削除を伴う workflow、外部サービスの設定変更。**承認なしで実行してよいもの**: 作り直せる生成物
  (区分表で `regenerable`) の再生成と push、新しいキーの追加、dry-run、検査・計測・再生成の workflow の起動。
  区分表と書き込みの止めは `.claude/rules/r2-storage-design.md`「書き込みの承認」が正典。
- 作業中に見つけた環境・ツールの不具合 (MCP の接続失敗・認証切れ、CLI の故障など) は、作業を止めたか
  次のセッションでも再現するものだけ起票する。先に backlog を ID・サービス名で検索し、同じ原因のカードが
  あれば観測日と症状を追記して新規カードを作らない。ユーザーしか直せないもの (OAuth の再認証など) は
  `[実行:ユーザー]` を付ける。利用上限や一度きりの接続断など期限付きで解消するものは起票せず、報告に留める。

## 8. Obsidian での一元編集

メイン vault `C:\Users\m004195\obsidian` の `projects/` に junction (Windows) / symlink (macOS) で
両リポの `.claude/todo/` を見せる (コピー・ミラーではないのでドリフトしない — vault 側 todo ミラーを
2026-07-27 に廃止した判断と両立する)。junction は vault の `.gitignore` 対象で、マシンごとに
vault の `.claude/scripts/todo/setup-todo-links.mjs` で張る。SSOT は常に各リポ側。

## 関連

- パーサ: `packages/ops/src/management/backlog-lib.cjs` (+ `__tests__/backlog-lib.test.cjs`)
- 自動処理 (行削除・gate): `.claude/rules/backlog-loop.md`
- 文書ガバナンス (検査コード DG050/055-059): `.claude/rules/docs-vs-issues.md` /
  `.claude/scripts/lib/check-docs-governance.cjs`
- 管理画面: `apps/admin/components/todo/todo-board.tsx` (層ごとの画面 `apps/admin/app/plan/*`・`app/strategy/effects`、アダプタ `apps/admin/lib/server/todo.ts`)
- doboku-note 側: `scripts/lib/backlog-lib.mjs` / `tools/admin-app/src/lib/todo.ts` /
  agent `todo-planner`・`backlog-curator` / skill `/backlog-sweep`
