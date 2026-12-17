#!/usr/bin/env bash
# note を browser-use で操作するシェルの、ブラウザへの唯一の入口 (source して使う)。
#
# つなぐ先は launch-note-cdp.mjs が開いた専用プロファイル (.local/playwright-note-profile) だけ。
# 別の端末で `node .claude/scripts/note/launch-note-cdp.mjs` を起動し、出てきた NOTE_BU_CDP=http://127.0.0.1:<port> を
# 付けて各スクリプトを実行する。NOTE_BU_CDP が無いときに、オーナーの Chrome や browser-use の一時プロファイルへは落とさない。
# ログインを保つのは `node packages/ops/src/measurement/refresh-session.mjs note` (ここからパスワードは入れない)。
#
#   source "$ROOT/.claude/scripts/note/note-browser.sh"
#   note_session_begin                 # 口の確認 → 排他ロック → 終了時の後始末を登録
#   note_assert_account || exit 1      # stats47 の照合 (current_user を開くので、開いているページは変わる)
#   BU open <url> / BU eval <js> / BU state ...   (NBU も同じ)
#
# 後始末 (note_session_end) は browser-use の接続を切るだけで、ブラウザ本体は終了させない。
# --cdp-url でつないだ browser-use の close は接続を外すだけである (browser-use 0.12.2 の skill_cli/daemon.py の shutdown)。
# ブラウザを閉じるのは launch-note-cdp.mjs を Ctrl+C したときだけなので、まとめて処理する間も 1 つのブラウザを使い回せる。
# オーナーの Chrome のタブや、ほかの作業の browser-use が開いた Chrome には触れない。
export PATH="$HOME/.browser-use-env/bin:$HOME/.browser-use/bin:$HOME/.local/bin:$PATH"

NOTE_LAUNCH_COMMAND="node .claude/scripts/note/launch-note-cdp.mjs"
NOTE_REFRESH_COMMAND="node packages/ops/src/measurement/refresh-session.mjs note"
NOTE_LOCK_DIR="${TMPDIR:-/tmp}/stats47-note-browser.lock"

note_launch_help(){
  cat <<EOF
  1. 別の端末で起動する: $NOTE_LAUNCH_COMMAND
  2. 出てきた NOTE_BU_CDP=http://127.0.0.1:<port> を付けて、このスクリプトを実行し直す
  起動側が「未ログイン」で止まるときは入り直す: $NOTE_REFRESH_COMMAND
EOF
}

note_refresh_help(){
  cat <<EOF
  入り直す: $NOTE_REFRESH_COMMAND
  (human_required と出たとき・ログイン自体が切れているときは、オーナーが npm run auth:recover -- note を実行し、開いたブラウザでログインする)
  入り直したあと、$NOTE_LAUNCH_COMMAND を起動し直す
EOF
}

# launch-note-cdp.mjs の口が開いていることを確かめる。開いていなければ 78 (設定の誤り) を返す
note_require_cdp(){
  if [ -z "${NOTE_BU_CDP:-}" ]; then
    echo "FAIL NOTE_BU_CDP が無い。note のブラウザは launch-note-cdp.mjs が開いた専用プロファイルだけを使う" >&2
    note_launch_help >&2
    return 78
  fi
  if ! curl -fsS --max-time 5 "$NOTE_BU_CDP/json/version" >/dev/null 2>&1; then
    echo "FAIL NOTE_BU_CDP=$NOTE_BU_CDP につながらない (launch-note-cdp.mjs が終了している)" >&2
    note_launch_help >&2
    return 78
  fi
}

BU(){
  if [ -z "${NOTE_BU_CDP:-}" ]; then
    echo "FAIL NOTE_BU_CDP が無い (browser-use ${1:-} を実行しなかった)" >&2
    note_launch_help >&2
    return 78
  fi
  browser-use --cdp-url "$NOTE_BU_CDP" "$@"
}
NBU(){ BU "$@"; }

# ログイン中のアカウントが stats47 であることを確かめる。未ログイン・別アカウント・読めないときは 77 を返し、
# 入り直しのコマンドを出す (曖昧なら止める側に倒す)。current_user を開くので、開いているページは変わる
note_assert_account(){
  local account=""
  BU open "https://note.com/api/v2/current_user" >/dev/null 2>&1; sleep 4
  account=$(BU eval "(()=>{try{return JSON.parse(document.body.innerText).data.urlname}catch(e){return 'unknown'}})()" 2>&1 \
    | sed -n 's/^result: //p' | head -1)
  [ "$account" = "stats47" ] && return 0
  echo "FAIL account gate: got '${account:-unknown}' (expected stats47)。note に stats47 でログインしていないので、何も操作せずに止めた" >&2
  note_refresh_help >&2
  return 77
}

note_acquire_lock(){
  if ! mkdir "$NOTE_LOCK_DIR" 2>/dev/null; then
    local holder=""
    [ -f "$NOTE_LOCK_DIR/pid" ] && holder=$(sed -n '1p' "$NOTE_LOCK_DIR/pid")
    if [[ "$holder" =~ ^[0-9]+$ ]] && kill -0 "$holder" 2>/dev/null; then
      echo "FAIL note のブラウザは別の操作が使用中 (pid=$holder)" >&2
      return 75
    fi
    rm -rf -- "$NOTE_LOCK_DIR"
    mkdir "$NOTE_LOCK_DIR" || { echo "FAIL cannot acquire note browser lock" >&2; return 75; }
  fi
  printf '%s\n' "$$" > "$NOTE_LOCK_DIR/pid"
}

# browser-use の接続を切り、この口につないだ daemon だけを止め、ロックを返す。
# ブラウザ本体・ほかの Chrome・タブ・ほかの作業の daemon には触れない
note_session_end(){
  trap - EXIT INT TERM
  browser-use close >/dev/null 2>&1 || true
  pkill -TERM -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null || true
  sleep 1
  pkill -KILL -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null || true
  rm -rf -- "$NOTE_LOCK_DIR"
}

# スクリプトの最初に 1 回呼ぶ。NOTE_PROFILE_LOCK_HELD=1 (親がロックと後始末を持つ) のときは口の確認だけ行う
note_session_begin(){
  note_require_cdp || exit $?
  [ "${NOTE_PROFILE_LOCK_HELD:-0}" = "1" ] && return 0
  note_acquire_lock || exit $?
  trap note_session_end EXIT
  trap 'note_session_end; exit 130' INT
  trap 'note_session_end; exit 143' TERM
}
