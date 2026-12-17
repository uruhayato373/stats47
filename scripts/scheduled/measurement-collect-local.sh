#!/bin/bash
# 認証付き計測を Mac で直接取得する (2026-10-19。CI の authenticated-measurement.yml の置き換え)。
# measurement-session-refresh.sh がログインを保ち直した直後に呼ぶ。
#
# 対話の作業フォルダ ($PROJECT_DIR) と git の操作が衝突しないよう、定期実行専用の clone ($CLONE_DIR) で
# 取得・要約・コミットする。プロファイル・.env.local・保管庫の鍵は $PROJECT_DIR のものを使う。
# 記録コミットには CI を止める印を付けない (付けると develop→main の PR の検査が止まる。.claude/rules/branch-workflow.md)。
#
# 引数: 取得元の名前 (a8 note など) を渡すと、その取得元だけを取り直す (npm run auth:recover が失敗した分だけを渡す)。無ければ全部
#
# 初回: git clone --branch develop https://github.com/uruhayato373/stats47.git ~/stats47-measurement && (cd ~/stats47-measurement && npm ci)

source "$(dirname "$0")/_common.sh"

CLONE_DIR="${STATS47_MEASUREMENT_CLONE:-$HOME/stats47-measurement}"
TITLE='認証付き計測に要対応の取得元がある'
LABEL='authenticated-measurement-alert'

cd "$CLONE_DIR"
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

git add data/authenticated/latest.json data/authenticated/revenue-history.json data/products/sales-ledger.json
# GSC の送信済みビューの推移は Mac の取り込み (ingest-gsc-export.py) だけが書く。CI は週フォルダしか戻さないので、
# ここで積まないと次回の reset で消える (2026-11-11。週フォルダの submitted-totals.json は保管庫経由で CI が戻す)。
if [ -f data/gsc/coverage-submitted-history.csv ]; then git add data/gsc/coverage-submitted-history.csv; fi
# 収益の明細 (日 × 商品) は summarize.mjs がここで書く。積まないと次回の reset で消える (2026-11-14)。
# AdSense の明細は週次の CI が書いた日別の記録 (data/adsense/snapshots) から作り、全チャネルの週・月・年の集計を作り直す (2026-12-02)。
# どちらも失敗しても取得の記録は積む (明細の欠けは週次の判定が「判定不能」で示す)
node .claude/scripts/metrics/write-adsense-daily.mjs || printf '\nAdSense の明細 (write-adsense-daily.mjs) を書けなかった。\n' >> /tmp/authenticated-measurement-summary.md
node packages/ops/src/metrics/write-revenue-rollup.mjs || printf '\n収益の集計 (write-revenue-rollup.mjs) を書けなかった。\n' >> /tmp/authenticated-measurement-summary.md
if [ -d data/revenue ]; then git add data/revenue; fi
if ! git diff --cached --quiet; then
  # データだけの記録なので pre-commit (型検査など数分) は通さない。CI の record job も同じ扱いだった。
  git -c core.hooksPath=/dev/null commit --quiet -m 'chore(metrics): authenticated measurement status (Mac)'
  push_clone_records measurement || exit 1
fi

# 取得元に失敗があれば Issue で知らせ、全件そろえば閉じる (CI の record job と同じ規則)。
EXISTING=$(gh issue list --state open --label "$LABEL" --limit 1 --json number --jq '.[0].number // empty')
if [ "$COLLECT_RC" = 0 ] && jq -e '.status == "pass"' data/authenticated/latest.json >/dev/null; then
  if [ -n "$EXISTING" ]; then gh issue close "$EXISTING" --comment "Mac の取得で全取得元がそろいました ($(date -Iseconds))"; fi
else
  printf '\n実行: Mac の定期実行 %s (ログ: ~/Library/Logs/stats47/measurement-collect-local.log)\n' "$(date -Iseconds)" >> /tmp/authenticated-measurement-summary.md
  if [ -n "$EXISTING" ]; then
    gh issue edit "$EXISTING" --title "$TITLE" --body-file /tmp/authenticated-measurement-summary.md
  else
    gh label create "$LABEL" --description 'Authenticated measurement collection or session failure' --color b60205 --force
    gh issue create --title "$TITLE" --label "$LABEL,auto-generated" --body-file /tmp/authenticated-measurement-summary.md
  fi
  exit 1
fi
