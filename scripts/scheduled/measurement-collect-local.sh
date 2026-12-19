#!/bin/bash
# 認証付き計測を Mac で直接取得する (2026-10-19。CI の authenticated-measurement.yml の置き換え)。
# measurement-session-refresh.sh がログインを保ち直した直後に呼ぶ。
#
# 対話の作業フォルダ ($PROJECT_DIR) と git の操作が衝突しないよう、定期実行専用の clone ($CLONE_DIR) で
# 取得・要約・コミットする。プロファイル・.env.local・保管庫の鍵は $PROJECT_DIR のものを使う。
# 記録コミットには CI を止める印を付けない (付けると develop→main の PR の検査が止まる。.claude/rules/branch-workflow.md)。
#
# 引数: 取得元の名前 (a8 note など) を渡すと、その取得元だけを取り直す (npm run auth:recover が失敗した分だけを渡す)。無ければ全部
#       --resume を渡すと、ログインも取得もせず、前回 commit か push の手前で止まった記録だけを反映する
#
# 段ごとの成否は packages/ops/src/measurement/collect-run.mjs が作業フォルダの .local に残す。終了コードは、
# 0 = 全部そろった / 1 = 失敗した取得元か段がある (今回の対象でない取得元を含む) / 75 = 別の取得が clone を使っていて始めなかった
#
# 初回: git clone --branch develop https://github.com/uruhayato373/stats47.git ~/stats47-measurement && (cd ~/stats47-measurement && npm ci)

source "$(dirname "$0")/_common.sh"

CLONE_DIR="${STATS47_MEASUREMENT_CLONE:-$HOME/stats47-measurement}"
TITLE='認証付き計測に要対応の取得元がある'
LABEL='authenticated-measurement-alert'

RUN_ID="${STATS47_RUN_ID:-$(date +%s)000}"
export STATS47_RUN_ID="$RUN_ID"
PENDING='.local/measurement-pending.json'
MODE=collect
if [ "${1:-}" = --resume ]; then MODE=resume; shift; fi

cd "$CLONE_DIR"
# 週次の取得と本人の復旧が重なったら、先の方が終わるのを待つ (取得 1 回は長くて 30 分ほど)
if ! hold_clone_lock 1800; then
  echo '別の取得か監査が専用 clone を使っているので、始めなかった' >&2
  exit 75
fi

stage() { # 段 結果
  node "$PROJECT_DIR/packages/ops/src/measurement/collect-run.mjs" --root "$PROJECT_DIR" --clone "$CLONE_DIR" --run-id "$RUN_ID" "$1" "$2" || true
}

# 記録を commit する。変更が無ければ何もしない
commit_records() {
  git add data/authenticated/latest.json data/authenticated/revenue-history.json data/products/sales-ledger.json || return 1
  # GSC の送信済みビューの推移は Mac の取り込み (ingest-gsc-export.py) だけが書く。CI は週フォルダしか戻さないので、
  # ここで積まないと次回の reset で消える (2026-11-11。週フォルダの submitted-totals.json は保管庫経由で CI が戻す)。
  if [ -f data/gsc/coverage-submitted-history.csv ]; then git add data/gsc/coverage-submitted-history.csv || return 1; fi
  if [ -d data/revenue ]; then git add data/revenue || return 1; fi
  # 楽天・A8 の月次の台帳は取得 (collect.mjs) がこの clone に書くが、ここで積まないと次の reset で消える (2026-12-19。
  # 楽天は 12-02、A8 は 11-29 の観測のまま止まり、週次の要約が楽天を古いと判定していた)
  for ledger in data/affiliate/rakuten-results.json data/affiliate/a8-results.json data/affiliate/a8-report-log.json data/affiliate/a8-ui-last-run.json; do
    if [ -f "$ledger" ]; then git add "$ledger" || return 1; fi
  done
  git diff --cached --quiet && return 0
  # データだけの記録なので pre-commit (型検査など数分) は通さない。CI の record job も同じ扱いだった。
  git -c core.hooksPath=/dev/null commit --quiet -m 'chore(metrics): authenticated measurement status (Mac)'
}

publish_records() {
  if ! commit_records; then stage commit failed; return 1; fi
  stage commit ok
  if ! push_clone_records "measurement-$RUN_ID"; then stage push failed; return 1; fi
  stage push ok
}

# 前の回が commit か push の手前で止まっていたら、続きから反映する。この後の reset で消えないよう、必ず最初に行う
resume_records() {
  [ -f "$PENDING" ] || return 0
  RUN_ID=$(jq -r '.runId // empty' "$PENDING" 2>/dev/null || true)
  RUN_ID="${RUN_ID:-$STATS47_RUN_ID}"
  local step branch
  step=$(jq -r '.stage // "commit"' "$PENDING" 2>/dev/null || echo commit)
  echo "前の回 ($RUN_ID) の記録が $step で止まっているので、続きから反映する"
  if [ "$step" = commit ]; then publish_records; return; fi
  branch=$(git for-each-ref --sort=-committerdate --format='%(refname:short)' "refs/heads/unpushed/*-measurement-$RUN_ID" | head -n 1)
  if [ -n "$branch" ]; then
    git fetch --quiet origin develop && git checkout --quiet develop && git reset --quiet --hard origin/develop || { stage push failed; return 1; }
    # 食い違ったら、古い方で上書きしない。反映済みの記録の方が新しいと確かめられたときだけ、この回の分は要らないとみなす。branch は残す
    if ! git -c core.hooksPath=/dev/null cherry-pick "origin/develop..$branch" >/dev/null 2>&1; then
      git cherry-pick --abort 2>/dev/null || git reset --quiet --hard origin/develop
      local mine theirs
      mine=$(git show "$branch:data/authenticated/latest.json" 2>/dev/null | jq -r '.generatedAt // empty' 2>/dev/null || true)
      theirs=$(git show origin/develop:data/authenticated/latest.json 2>/dev/null | jq -r '.generatedAt // empty' 2>/dev/null || true)
      if [ -z "$mine" ] || [ -z "$theirs" ] || [[ ! "$theirs" > "$mine" ]]; then
        stage push failed
        echo "記録が食い違い、どちらが新しいか確かめられない。branch $branch を見て手で反映する" >&2
        return 1
      fi
      stage push superseded
      echo "後の記録が先に入っているので、前の回の記録は反映しない。branch $branch に残してある" >&2
      return 0
    fi
  fi
  if ! push_clone_records "measurement-$RUN_ID"; then stage push failed; return 1; fi
  if [ -n "$branch" ]; then git branch -D "$branch" >/dev/null 2>&1 || true; fi
  stage push ok
}

RESUME_RC=0
resume_records || RESUME_RC=$?
RUN_ID="$STATS47_RUN_ID"
if [ "$MODE" = resume ]; then exit "$RESUME_RC"; fi
# 前の回を反映できないまま一部だけを取り直すと、目印が新しい回に替わり、取り直さない取得元の記録が届かなくなる。
# 全部を取る回は前の回の分も取り直すので、そのまま進む
if [ "$RESUME_RC" != 0 ] && [ "$#" -gt 0 ]; then exit 1; fi
# commit の手前で止まったままなら、記録は clone の作業ツリーにしか無い。reset で消さずに止める
if [ "$RESUME_RC" != 0 ] && [ "$(jq -r '.stage // "commit"' "$PENDING" 2>/dev/null || echo commit)" = commit ]; then exit 1; fi

git fetch --quiet origin develop
git checkout --quiet develop
git reset --quiet --hard origin/develop
# lockfile が変わったときだけ依存関係を入れ直す
LOCK_HASH=$(shasum package-lock.json | cut -d' ' -f1)
if [ "$(cat .local/measurement-lock-hash 2>/dev/null)" != "$LOCK_HASH" ]; then
  npm ci --no-audit --no-fund --loglevel=error
  mkdir -p .local && echo "$LOCK_HASH" > .local/measurement-lock-hash
fi

# 取得が途中で落ちても、記録と通知の段まで進む (_common.sh の set -e で止めると Issue が作られない)
COLLECT_RC=0
node .claude/scripts/measurement/collect-local.mjs --main-root "$PROJECT_DIR" "$@" || COLLECT_RC=$?
if [ "$COLLECT_RC" != 0 ]; then
  printf 'Mac の取得 (collect-local.mjs) が rc=%s で止まった。記録は更新していない可能性がある。\n' "$COLLECT_RC" > /tmp/authenticated-measurement-summary.md
fi

# 収益の明細 (日 × 商品) は summarize.mjs がここで書く。積まないと次回の reset で消える (2026-11-14)。
# AdSense の明細は週次の CI が書いた日別の記録 (data/adsense/snapshots) から作り、全チャネルの週・月・年の集計を作り直す (2026-12-02)。
# どちらも失敗しても取得の記録は積む (明細の欠けは週次の判定が「判定不能」で示す)
DERIVED_RC=0
node .claude/scripts/metrics/write-adsense-daily.mjs || { DERIVED_RC=1; printf '\nAdSense の明細 (write-adsense-daily.mjs) を書けなかった。\n' >> /tmp/authenticated-measurement-summary.md; }
node packages/ops/src/metrics/write-revenue-rollup.mjs || { DERIVED_RC=1; printf '\n収益の集計 (write-revenue-rollup.mjs) を書けなかった。\n' >> /tmp/authenticated-measurement-summary.md; }

PUBLISH_RC=0
publish_records || PUBLISH_RC=$?
if [ "$PUBLISH_RC" != 0 ]; then
  printf '\n取得の記録を develop へ反映できなかった。`npm run auth:recover -- --required` で、取り直さずに続きから反映できる。\n' >> /tmp/authenticated-measurement-summary.md
fi

# 取得元か反映に失敗があれば Issue で知らせ、全部そろえば閉じる (CI の record job と同じ規則)。
PASSED=0
if [ "$COLLECT_RC" = 0 ] && [ "$PUBLISH_RC" = 0 ] && [ "$DERIVED_RC" = 0 ] &&
  jq -e '.status == "pass" and (.salesLedger.status // "pass") == "pass" and all((.revenueDaily // [])[]; .status == "pass")' data/authenticated/latest.json >/dev/null; then PASSED=1; fi
update_issue() {
  local existing
  existing=$(gh issue list --state open --label "$LABEL" --limit 1 --json number --jq '.[0].number // empty') || return 1
  if [ "$PASSED" = 1 ]; then
    [ -z "$existing" ] || gh issue close "$existing" --comment "Mac の取得で全取得元がそろいました ($(date -Iseconds))"
    return
  fi
  printf '\n実行: Mac の定期実行 %s (ログ: ~/Library/Logs/stats47/measurement-collect-local.log)\n' "$(date -Iseconds)" >> /tmp/authenticated-measurement-summary.md
  if [ -n "$existing" ]; then
    gh issue edit "$existing" --title "$TITLE" --body-file /tmp/authenticated-measurement-summary.md
  else
    gh label create "$LABEL" --description 'Authenticated measurement collection or session failure' --color b60205 --force || return 1
    gh issue create --title "$TITLE" --label "$LABEL,auto-generated" --body-file /tmp/authenticated-measurement-summary.md
  fi
}
if update_issue; then stage notice ok; else stage notice failed; echo '失敗を知らせる Issue を更新できなかった' >&2; fi
[ "$PASSED" = 1 ] || exit 1
