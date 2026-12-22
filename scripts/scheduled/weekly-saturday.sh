#!/bin/bash
# 週次の取得 (`npm run weekly:collect`)。週次レビュー (/weekly-review) の最初の段で回す。
# 起動するのは Mac mini の Claude の予定タスク `stats47-weekly-review-2` (毎週土曜 07:30・無人) で、取得 → レビュー → 次週の計画まで続ける
# (2026-11-14 オーナー決定。launchd の自動起動は 2026-11-08 にやめたまま。予定タスクは失敗した取得元を「判定不能」として
# 報告に載せるので、黙って落ちることはない)。手で回すときも同じコマンド。定期実行は 1 か所だけにする (2026-12-05 に旧 Mac の
# 予定タスクと二重に走った。MACBOOK-SCHEDULED-TASKS-RETIRE-01)。やっていない週は review-cadence-guard が Issue にする。
# ログインが要る取得と週次監査を、この Mac で順に回す。
#   0. GSC のログイン: Google の認証 cookie が切れていれば、専用プロファイルの Chrome を開いて人のログインを最大 10 分待つ
#   1. 認証付き計測: measurement-session-refresh.sh (ログインを保ち、専用 clone で取得・記録して develop へ push)
#   2. note の計測: fetch-note-metrics.sh (表紙監査 + note のダッシュボード。作業フォルダに書く。従来どおり)
#   3. (外した) ASP の巡回 scout-asp-weekly.sh。広告の停止後に A8 の offer profile が無く毎週失敗していたので、
#      2026-12-13 のオーナー決定で土曜の取得から外した。スクリプトと agent・skill は退役を決めるまで残す (DOCS-CONSOLIDATION-2026-12)
#   4. 週次監査 11 本: 専用 clone で `npm run weekly:audits` を回し、監査が書いた記録を develop へ push する。
#      要約とログは作業フォルダの .local/weekly-audits/<日付>/ にも写す (レビューはそこを読む)
#   5. 広告の配置の撮影: 本番 (https://stats47.jp) を全ページの種類 × 3 幅で撮り、作業フォルダの .local/ad-layout/<日付>/ へ書く
#      (管理画面 /ads/layout が読む)。広告・計測・アフィリエイトの通信はブラウザから出る前に止め、通った通信が
#      1 件でもあれば失敗にする。古い撮影は直近 8 回だけ残す (AD-LAYOUT-WEEKLY-CAPTURE-01)
#   6. SEO 文案 (Claude を使わない): NotebookLM に検索候補の上位 10 ページの seoTitle / seoDescription の案を出させ、
#      決定的な検査 (新しい数値・県名を書かない・字数・NG ワード) を通った案を .local/notebooklm-seo/<日付>/ へ書く。
#      追跡ファイルは変えない。当てるのは作業ブランチで `--apply` (.claude/scripts/notebooklm/seo-proposals.mjs)
#   7. X のブックマーク: 新しくブックマークした投稿とリンク先を集め、原本を Drive の stats47/Xブックマーク/<日付>/ へ移し、
#      台帳 data/x-bookmarks/bookmarks.json に未判定の行を足す (作業フォルダ。読み取り専用。判定は週次レビューで行う)
# API で取れる計測 (GSC・GA4・AdSense・PSI・Cloudflare・Instagram Graph) は CI のまま (Mac が眠っていても欠けないように)。
# 1 つが落ちても次へ進み、どれかが落ちたら最後に exit 1 (週次レビューの Phase 0b で拾う)。合計で 1〜2 時間かかるので、
# レビューではバックグラウンドで起動し、終わるまでに Phase 0 を進める。
#
# ログ: ~/Library/Logs/stats47/weekly-saturday.log (各段のログは同じフォルダの <段>.log)

source "$(dirname "$0")/_common.sh"
set +e

CLONE_DIR="${STATS47_MEASUREMENT_CLONE:-$HOME/stats47-measurement}"
SCRIPTS="$PROJECT_DIR/scripts/scheduled"
LOCK="$LOG_DIR/weekly-saturday.lock"
# 監査が書く記録 (旧 workflow が git add していたもの)。clone は毎回 origin/develop に戻すので、ここにある差分は監査の分だけ
AUDIT_RECORDS=(
  data/business/growth-weekly.json
  data/blog data/site data/provenance data/ranking data/data-quality data/estat data/metrics data/surveys data/note data/products/kdp-search-ranks data/ci
  contents/blog .claude/todo/backlog.md .claude/config/survey-taxonomy-ratchet.json
  packages/data-configs/src/prominence/ranking-prominence.generated.ts
)

# 前の回が動いている間は始めない (二重に走ると clone の reset と push がぶつかる)
if ! mkdir "$LOCK" 2>/dev/null; then
  # 番号だけで判断すると、再起動の後に別の処理が同じ番号を持ったとき、二度と始まらなくなる
  if [ -f "$LOCK/pid" ] && ps -o command= -p "$(cat "$LOCK/pid")" 2>/dev/null | grep -q weekly-saturday; then
    echo "$(date -Iseconds) [weekly-saturday] already running pid=$(cat "$LOCK/pid")" >> "$LOG_DIR/weekly-saturday.log"
    exit 0
  fi
  rm -rf "$LOCK" && mkdir "$LOCK"
fi
echo "$$" > "$LOCK/pid"
trap 'rm -rf "$LOCK"' EXIT
# この回が動いている間だけ眠らせない
caffeinate -i -w "$$" &

failed=()
step() { # name command...
  local name="$1"
  shift
  log_run "$name" "$@" || failed+=("$name")
}

# clone へ cd するので subshell で走らせる (後の段の作業フォルダを変えない)
weekly_audits() (
  cd "$CLONE_DIR" || return 1
  hold_clone_lock 3600 || return 1
  # 計測の記録の反映が残っていれば先に進める。commit の手前で止まった記録は、下の reset で消えるので監査を始めない
  if [ -f .local/measurement-pending.json ] && ! bash "$SCRIPTS/measurement-collect-local.sh" --resume &&
    grep -q '"stage":"commit"' .local/measurement-pending.json; then return 1; fi
  git fetch --quiet origin develop || return 1
  git checkout --quiet develop || return 1
  git reset --quiet --hard origin/develop || return 1
  git clean --quiet -fd -- "${AUDIT_RECORDS[@]}" || return 1
  local lock_hash
  lock_hash=$(shasum package-lock.json | cut -d' ' -f1)
  if [ "$(cat .local/measurement-lock-hash 2>/dev/null)" != "$lock_hash" ]; then
    npm ci --no-audit --no-fund --loglevel=error || return 1
    mkdir -p .local && echo "$lock_hash" > .local/measurement-lock-hash
  fi
  # 非公開 R2 を読む監査 (estat-ssds の表の写しなど) の鍵。clone に .env.local を置かない決まりなので、
  # 計測の入口 (collect-local.mjs) と同じく作業フォルダの .env.local から R2 の 3 つだけを、この段の中にだけ渡す。
  # 値は表示しない。無ければ何も足さず、監査側が「R2 authentication unavailable」で止まる (2026-12-19)
  local r2_env
  r2_env=$(node -e 'const p=require("path").join(process.argv[1],".env.local");if(!require("fs").existsSync(p))process.exit(0);const e=require("dotenv").parse(require("fs").readFileSync(p));for(const k of ["R2_S3_ENDPOINT","R2_ACCESS_KEY_ID","R2_SECRET_ACCESS_KEY"])if(e[k])console.log(`export ${k}=\x27${e[k].split("\x27").join("\x27\\\x27\x27")}\x27`)' "$PROJECT_DIR") || return 1
  eval "$r2_env"
  local rc=0
  npm run --silent weekly:audits || rc=$?
  # 要約とログを作業フォルダへ写す (失敗した回も写す。レビューが原因を読む)
  local day
  day=$(TZ=Asia/Tokyo date +%F)
  if [ -d ".local/weekly-audits/$day" ]; then
    mkdir -p "$PROJECT_DIR/.local/weekly-audits"
    rm -rf "$PROJECT_DIR/.local/weekly-audits/$day"
    cp -R ".local/weekly-audits/$day" "$PROJECT_DIR/.local/weekly-audits/$day"
  fi
  git add -A -- "${AUDIT_RECORDS[@]}" 2>/dev/null
  if ! git diff --cached --quiet; then
    # データだけの記録なので pre-commit は通さない。1MB 超のファイルだけは同じ検査で止める (全員のコミットが止まるため)
    node .claude/scripts/lib/check-repo-hygiene.cjs --staged --baseline || return 1
    git -c core.hooksPath=/dev/null commit --quiet -m "chore(weekly-audits): Saturday audit records $day (Mac)" || return 1
    push_clone_records weekly-audits || return 1
  fi
  return "$rc"
)

# 広告の配置の撮影 (AD-LAYOUT-WEEKLY-CAPTURE-01・2026-11-24 オーナー決定 (a) 土曜ランナーで本番を撮る)。
# 本番へは読むだけで、デプロイしない。広告・計測の通信は capture-ad-layout.ts が止め、通ったら exit 1 にする。
AD_LAYOUT_KEEP=8
ad_layout_capture() {
  local rc=0
  npx tsx .claude/scripts/ads/capture-ad-layout.ts --base-url https://stats47.jp || rc=$?
  # 落ちた回の撮影も残す (レビューが manifest の error と adTraffic を読む)。古い日付の撮影だけを消す
  find .local/ad-layout -mindepth 1 -maxdepth 1 -type d -name '????-??-??' 2>/dev/null | sort -r | tail -n +"$((AD_LAYOUT_KEEP + 1))" |
    while IFS= read -r dir; do rm -rf "$dir"; done
  return "$rc"
}

{
  echo ""
  echo "=== $(date -Iseconds) [weekly-saturday] start ==="
} >> "$LOG_DIR/weekly-saturday.log"
# GSC の画面の取得は Google のログインが要る。切れていれば最初に専用プロファイルの Chrome を開いて通知し、
# 人がログインして閉じるのを最大 10 分待つ (パスワード・2 段階認証は自動入力しない)。有効なら何も開かない
step gsc-login node .claude/scripts/google-admin/cli.mjs login --if-expired --wait
step measurement bash "$SCRIPTS/measurement-session-refresh.sh"
step note-metrics bash "$SCRIPTS/fetch-note-metrics.sh"
step weekly-audits weekly_audits
step ad-layout ad_layout_capture
step notebooklm-seo node .claude/scripts/notebooklm/seo-proposals.mjs
step x-bookmarks node .claude/scripts/sns/collect-x-bookmarks.mjs

if [ "${#failed[@]}" -gt 0 ]; then
  echo "=== $(date -Iseconds) [weekly-saturday] FAILED: ${failed[*]} ===" >> "$LOG_DIR/weekly-saturday.log"
  exit 1
fi
echo "=== $(date -Iseconds) [weekly-saturday] ok ===" >> "$LOG_DIR/weekly-saturday.log"
