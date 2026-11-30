#!/bin/bash
# session-preflight.sh — ログインが要るサービスの保存済みセッションを毎日確かめ、切れる前に知らせる (Mac だけ)。
# 日次タスク (daily-task.sh・launchd com.stats47.daily-task) が 09:00 の枠で、切れた取得元の入り直しの後に呼ぶ。
#
# ブラウザを起動せず、ネットワークに出ず、ファイルを読むだけ。専用プロファイルの Cookies と storageState から
# 認証 cookie の名前と期限だけを読み、失敗印 (.local/authenticated-measurement/<source>.autologin-failed) と合わせて分ける。
# 期限が近い (3 日以内)・切れている・失敗印ありがあれば macOS の通知を出す。通知の文に復旧コマンド
# (node packages/ops/src/measurement/refresh-session.mjs <source> --wait-human) が入る。このスクリプトは入り直さない
# (切れた a8・kdp・note の入り直し 1 回は、日次タスクの前の段 packages/ops/src/measurement/relogin-expired.mjs が行う)。
# 結果は .local/session-preflight/latest.json (管理画面 /ops/auth が読む)。
# 対象と認証 cookie の名前の正本: .claude/config/auth-credentials.json の sessions。実装: packages/ops/src/measurement/session-preflight.mjs
#
# 登録は日次タスクの 1 本だけ (オーナーが Mac で 1 回): bash scripts/scheduled/daily-task.sh install
source "$(dirname "$0")/_common.sh"
log_run session-preflight node packages/ops/src/measurement/session-preflight.mjs --write --notify
