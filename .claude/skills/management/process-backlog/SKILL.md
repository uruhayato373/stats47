---
name: process-backlog
domain: plan
description: .claude/todo のバックログを分類して処理し、機械ゲートを通したものだけ行削除する。ledger に証拠を残し verify で突合する。Use when user says "バックログを処理", "バックログを消化", "process-backlog".
primary_agent: backlog-processor
co_agents: [backlog-solver-hard]
---

# process-backlog

`.claude/todo/backlog.md` のエントリを分類して処理し、
**機械ゲートを通ったものだけ**を行削除する。週次の CI と同じ手順を
セッション内で回す入口。週次の CI と対話の引継ぎを区別する。

対象指定のない対話では `npm run backlog:next` を使い、1件ごとに現在の優先順で選ぶ。レビュー由来のカードだけを確認する場合は `npm run backlog:waits -- handoff` を読む。`.claude/rules/todo-standards.md` §5 に従い、
対話で依頼された作業を原票の初回担当へ渡す。以下の自動処理・削除手順には入れない。

全体の確認は `npm run backlog:waits -- board`、週次計画の候補抽出は `--weekly`。週次の整合監査で `npm run backlog:waits -- checks --run` が対象原票の共通検査を種類ごとに1回実行する。`--run` を除くと予定だけ表示する。検証欄の任意コマンドは実行しない。検査の成功と原票の完了は別に判断する。
規約の正典は `.claude/rules/backlog-loop.md`。class 定義・gate 表・安全境界はそちらを読む。

## 手順

### 1. 開始時の HEAD を控える (verify の基準)

```bash
BASE=$(git rev-parse HEAD)
```

### 2. キューを得る

```bash
node .claude/scripts/backlog-loop/build-backlog-queue.mjs --limit 3 --json
```

`picked[]` が処理対象。`needsOwner[]` は対話・別環境・判断待ち等を含む自動処理の対象外なので、無人では**触らない**
(週次で人間へ surface される)。`skipped[]` は in-progress か quarantine。

### 3. 1 件ずつ分類して処理する

`route._pendingClassification` が true なら自分で class を決める。既知 class があれば踏襲し、
違うと判断したら再分類する (ledger が `reclassifiedFrom` に履歴を残し、学習の材料になる)。

class ごとの gate は正典の表に従う。**gate は実際に実行する**。

`impl-large` / `indicator-expansion` / escalated は Agent tool で `backlog-solver-hard` へ委譲する
(`mode: "bypassPermissions"`)。起動 prompt の冒頭に Task Capsule と Output Format を置く
(`.claude/rules/agent-output-contract.md`)。委譲の設計とモデル選定は
`.claude/rules/model-prompting.md` に従う。

**subagent 同時起動は最大 2 体**。1 起動 1 エントリで、互いに独立した file boundary を持つ
案件だけを並列にする (同じファイルを触る可能性があれば直列)。バックログのエントリは
scope が重なることがあるため、既定は 1 体で、明らかに独立している場合のみ 2 体。

### 4. 終わったものを閉じる

```bash
npm run backlog -- done --id <ID> --class <class> --model sonnet \
  --gate-commands "npm run type-check,npm test" --gate-pass --evidence "何を根拠に完了としたか (≤280字)"
```

行の削除と証拠の記録を 1 回で行う。`--gate-commands` と `--gate-pass` が無ければ閉じない。
閉じた結果として小さい残件が出たら `--follow-ups <新ID>` で名指しする。

### 5. 終わらなかったものを記録する (行は残す)

```bash
node .claude/scripts/backlog-loop/record-backlog-outcome.mjs \
  --id <ID> --class <class> --outcome failed --fail-reason "..." --model sonnet --evidence "..."
```

再現できなかったら `--outcome deferred`。文章に引用符やバッククォートが入るときは `--input <json>` で渡す。

### 6. verify を通す

```bash
node .claude/scripts/backlog-loop/verify-backlog-run.mjs --base "$BASE" --queued "<ID1>,<ID2>"
npm run docs:check
```

verify が落ちたら**行を戻す**。gate 未実行のまま削除しようとしている状態なので、
`--outcome failed` か `deferred` で記録し直す。

## やってはいけないこと

- ゲートを実行せずに `--gate-pass` を付ける (verify が突合して落とす)
- `.claude/state/backlog-loop/ledger.json` を直接編集する (証拠の捏造)
- `.claude/todo/improvements.md` を触る (improvement-triage の排他 write)
- `blocked-owner-*` エントリの status 変更・削除
- deploy / 本番 R2 push (人間の明示承認が要る)
- `git add -A` (明示パスのみ)

## 関連

- 正典: `.claude/rules/backlog-loop.md`
- agent: `.claude/agents/backlog-processor.md` / `.claude/agents/backlog-solver-hard.md`
- policy: `.claude/config/backlog-routing-policy.json`
- TODO 作成契約: `.claude/rules/docs-vs-issues.md` / `.claude/rules/todo-standards.md`
