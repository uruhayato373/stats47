---
name: verification-loop
domain: ops
description: 変更範囲から必要な品質ゲートを選ぶ（ビルド→型→lint→テスト→セキュリティ→diff）。Use when user says "品質チェック", "verification-loop", "検証ループ". デプロイ前の最終チェック.
primary_agent: devops-runner
---

変更範囲に応じて6項目から必要な検査を実行する。複数工程では `npm run check:plan -- 開始SHA` と先行検査の記録を参照する。各フェーズの結果をマークダウンテーブルで報告する。

## 用途

- 大規模リファクタリング後の品質確認
- PR 作成前の self-review
- 変更をまとめた節目の確認（時間経過だけで同じ検査を再実行しない）

## 引数

| 引数 | 必須 | デフォルト | 説明 |
|---|---|---|---|
| `--skip` | × | なし | スキップするフェーズ（例: `--skip lint`） |
| `--fix` | × | false | 自動修正可能な問題を修正 |

## 手順

対象は `.claude/rules/local-environment.md`「検証コマンドの粒度」で選ぶ。小変更にフルbuild・全テストを強制しない。
既に成功した同じ入力・同じコマンドの結果は引き継ぎ、コード・依存・設定・生成データの変更、
失敗、未解決の懸念がある場合に再検証する。Codex / Claude の記録方法は
`.claude/rules/local-environment.md`「Codex / Claude の作業共有」を参照する。
以下はリリース向けの全項目。省略した項目と理由は最終報告へ記載する。

### Phase 0: 既知の問題参照（推奨）

`.claude/skills/management/knowledge/SKILL.md` と `.claude/skills/learned/` を読み、今回の変更に関連する過去の失敗パターンがないか確認する。

DB マイグレーション・デプロイ・API 連携に関わる変更時は必須。それ以外はスキップ可。

### Phase 1: ビルド検証（ゲーティング）

```bash
npx turbo run build --filter=web
```

**ビルドが失敗した場合は即停止。** 他のフェーズに進まない。

### Phase 2: 型チェック

```bash
npx tsc --noEmit -p apps/web/tsconfig.json
```

エラー数を記録。CRITICAL エラー（型不一致）がある場合は警告。

### Phase 3: Lint

```bash
cd apps/web && npx eslint src/ --ext .ts,.tsx --max-warnings 0
```

ESLint config は `apps/web/eslint.config.mjs` にあるため、`apps/web` ディレクトリから実行すること。

### Phase 4: テスト実行

```bash
cd apps/web && npx vitest run --reporter=verbose 2>&1
```

- テスト数・通過数・失敗数を記録
- 失敗テストがある場合は詳細を報告

### Phase 5: セキュリティスキャン

```bash
# シークレットパターンの検出
rg -c "(sk-[a-zA-Z0-9]{20,}|api_key\s*[:=]\s*['\"][^'\"]+|password\s*[:=]\s*['\"][^'\"]+)" apps/web/src/ packages/ --glob '!*.test.*' 2>/dev/null

# client bundle へのサーバーシークレット漏洩チェック
rg -c "process\.env\.(ESTAT_|D1_|DB_|SECRET)" apps/web/src/ --glob '!*server*' --glob '!*action*' 2>/dev/null

# console.log のシークレット出力
rg -c "console\.(log|info).*\b(key|token|secret|password)\b" apps/web/src/ 2>/dev/null
```

### Phase 6: Git diff レビュー

```bash
git diff --stat HEAD
git diff --numstat HEAD | awk '{added+=$1; deleted+=$2} END {print "+" added " / -" deleted}'
```

- 変更ファイル数・追加行数・削除行数を記録
- 1 ファイル 500 行超の変更がある場合は分割を推奨

## 出力フォーマット

```markdown
## Verification Loop 結果

| Phase | 項目 | 結果 | 詳細 |
|---|---|---|---|
| 0 | 既知問題 | CHECKED/SKIP | 関連パターン |
| 1 | ビルド | PASS/FAIL | — |
| 2 | 型チェック | PASS/WARN(N件) | エラー内容 |
| 3 | Lint | PASS/SKIP/WARN | — |
| 4 | テスト | PASS(N/N) | 失敗テスト一覧 |
| 5 | セキュリティ | PASS/WARN(N件) | 検出パターン |
| 6 | Diff | INFO | +N / -N, Nファイル |

### PR Ready: YES / NO
- YES: 今回必要なローカル検査がすべて PASS。対象外・後続CIの項目は SKIP と理由を明示する。
- NO: 必要な検査の未実行・FAIL・CRITICAL WARN がある場合。CIの合否は別に報告する。
```

## 関連スキル

- `/security-review` — 詳細セキュリティレビュー
- `/run-tests` — テスト実行（Phase 4 の詳細版）
