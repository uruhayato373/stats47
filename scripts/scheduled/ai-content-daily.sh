#!/bin/bash
# ランキングの AI 解説を Gemini API (無料枠) で生成し、通過したものを送り箱 (data/ai-content-staging/) に置いて develop へ push する
# (2026-12-03 から毎朝の段だったが、2026-12-07 に外した。今は手で回すだけ。既定の作り直しの経路は Claude の
# .claude/scripts/ai-content/run-claude-batch.sh で、データ更新とランキング公開のときに対象だけを作る)。
#
# 生成・監査・審査は CI と同じスクリプト (generate-parallel.ts) で、Claude は使わない。公開は push を受けた
# publish-ai-content.yml が監査し直して R2 へ出す (Mac から R2 には書かない)。対話の作業フォルダと git が衝突しないよう、
# 計測の取得と同じ定期実行専用の clone ($CLONE_DIR) で動かす。Gemini の鍵は $PROJECT_DIR/.env.local の GEMINI_API_KEY を
# dotenv が読む (値はログに出さない)。push のコミットには CI を止める印を付けない (付けると公開の workflow が動かない)。
#
# 手で特定のキーを作り直す: STATS47_AI_CONTENT_KEYS=key1,key2 bash scripts/scheduled/ai-content-daily.sh
# 件数を変える: STATS47_AI_CONTENT_LIMIT=N (既定 20。2026-12-04 に 10 から上げた)
#
# 終了コード: 0 = 1 件以上通って push した / 対象なし、1 = 通過 0 件・鍵なし・push の失敗

source "$(dirname "$0")/_common.sh"

CLONE_DIR="${STATS47_MEASUREMENT_CLONE:-$HOME/stats47-measurement}"
LIMIT="${STATS47_AI_CONTENT_LIMIT:-20}"

# 行頭の空白・export を許す (dotenv と同じ読み方。値は読まない)
if ! grep -qE '^[[:space:]]*(export[[:space:]]+)?GEMINI_API_KEY[[:space:]]*=[[:space:]]*[^[:space:]#]' "$PROJECT_DIR/.env.local" 2>/dev/null; then
  echo "GEMINI_API_KEY が $PROJECT_DIR/.env.local に無い。無料枠の鍵をオーナーが置くまで生成しない" >&2
  notify_mac "AI 解説: GEMINI_API_KEY が .env.local に無いので生成していない"
  exit 1
fi

cd "$CLONE_DIR"
git fetch --quiet origin develop
git checkout --quiet develop
git reset --quiet --hard origin/develop
git clean --quiet -fd -- data/ai-content-staging
LOCK_HASH=$(shasum package-lock.json | cut -d' ' -f1)
if [ "$(cat .local/measurement-lock-hash 2>/dev/null)" != "$LOCK_HASH" ]; then
  npm ci --no-audit --no-fund --loglevel=error
  mkdir -p .local && echo "$LOCK_HASH" > .local/measurement-lock-hash
fi

export DOTENV_CONFIG_PATH="$PROJECT_DIR/.env.local"
export R2_PUBLIC_FETCH_URL="${R2_PUBLIC_FETCH_URL:-$(node --input-type=module -e 'import { R2_PUBLIC_ORIGIN } from "./packages/r2-storage/mirror/r2-keys.mjs"; process.stdout.write(R2_PUBLIC_ORIGIN)')}"
export GEMINI_TEXT_MODEL="gemini-3.5-flash-lite"
export NODE_OPTIONS="--conditions react-server"
RUN_ID="mac-$(date +%Y%m%d-%H%M%S)"
WORK=".local/ai-content-daily"
mkdir -p "$WORK"
rm -f "$WORK"/*.json "$WORK"/targets.txt

node .claude/scripts/ai-content/build-ai-content-queue.mjs --scope all
if [ -n "${STATS47_AI_CONTENT_KEYS:-}" ]; then
  # 手で作り直すキーを指定したとき (隔離されたキーも含めて、指定どおりに回す)
  echo "$STATS47_AI_CONTENT_KEYS" | tr ', ' '\n\n' > "$WORK/targets.txt"
else
  node .claude/scripts/ai-content/build-ai-content-queue.mjs --no-build --next "$LIMIT" > "$WORK/targets.txt"
fi
KEYS=$(sed '/^$/d' "$WORK/targets.txt" | paste -sd, -)
if [ -z "$KEYS" ]; then
  echo "作り直しの対象なし"
  exit 0
fi
echo "対象: $KEYS"

# 失敗しても記録の段まで進む (無料枠の preflight で止まった日も記録に残す)
PREFLIGHT_RC=0
npm run ai:preflight --workspace @stats47/ai-content -- \
  --targets "$(echo "$KEYS" | tr ',' '\n' | wc -l | tr -d ' ')" \
  --report "$PWD/$WORK/gemini-preflight.json" || PREFLIGHT_RC=$?
GEN_RC=0
if [ "$PREFLIGHT_RC" = 0 ]; then
  npm run ai:gen --workspace @stats47/ai-content -- \
    --model gemini-api --critic gemini-api --concurrency 1 --retries 1 --outbox \
    --keys "$KEYS" --report "$PWD/$WORK/gemini-run.json" || GEN_RC=$?
fi

ARGS=(--preflight-report "$WORK/gemini-preflight.json" --run-id "$RUN_ID")
if [ -f "$WORK/gemini-run.json" ]; then ARGS+=(--report "$WORK/gemini-run.json"); fi
node .claude/scripts/ai-content/record-gemini-run.mjs "${ARGS[@]}" || true

PASSED=""
if [ -f "$WORK/gemini-run.json" ]; then
  PASSED=$(node -e "const r=require('./$WORK/gemini-run.json');console.log(r.results.filter(x=>x.status==='ok').map(x=>x.rankingKey).join(','))")
  FAILED=$(node -e "const r=require('./$WORK/gemini-run.json');console.log(r.results.filter(x=>x.status!=='ok').map(x=>x.rankingKey).join(','))")
  node .claude/scripts/ai-content/record-generation-outcome.mjs \
    --state data/ai-content/remediation/generation-failures.json \
    --passed "$PASSED" --failed "$FAILED" --reason gemini-daily
fi

git add -- data/ai-content data/ai-content-staging
if ! git diff --cached --quiet; then
  # データだけの記録なので pre-commit は通さない (計測の取得と同じ扱い)
  git -c core.hooksPath=/dev/null commit --quiet -m "chore(ai-content): 毎朝の Gemini の生成 (Mac) ${PASSED:+通過 $PASSED}"
  push_clone_records ai-content || exit 1
fi

if [ "$PREFLIGHT_RC" != 0 ]; then
  notify_mac "AI 解説: Gemini の preflight が rc=$PREFLIGHT_RC で止まった (無料枠の上限か鍵を確認)"
  exit 1
fi
if [ -z "$PASSED" ]; then
  notify_mac "AI 解説: 対象 $(echo "$KEYS" | tr ',' '\n' | wc -l | tr -d ' ') 件のうち通過 0 件 (rc=$GEN_RC)"
  exit 1
fi
echo "通過: $PASSED (push 済み。公開は publish-ai-content.yml)"
