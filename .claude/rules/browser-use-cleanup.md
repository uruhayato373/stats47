---
paths:
  - ".claude/scripts/{note,kdp,google-admin}/**"
  - ".claude/skills/{note,product,sns/x-viral-research,sns/update-x-profile}/**"
  - ".claude/agents/note-manager.md"
---
# browser-use クリーンアップ規約

browser-use を使うスキル / スクリプトは終了時に必ず daemon 停止 + Chrome タブクローズすること。

`browser-use ... close` は page を閉じるだけで `browser_use.skill_cli.daemon` を止めない。さらに `--profile "Profile 1"` で起動した場合は **ユーザーの実 Chrome 内にタブを開く** ため daemon kill 後もタブが残る（2026-04-25 検証で daemon 6 個 + note タブ 5 個残存）。

## bash スクリプトでの必須 trap（3段すべて）

```bash
trap '
  pkill -KILL -f "browser_use.skill_cli.daemon" 2>/dev/null
  pkill -KILL -f "user-data-dir=.*ms-playwright/mcp-chrome" 2>/dev/null
  ps -Axo pid,command | grep "browser-use-user-data-dir" | grep -v grep \
    | awk "{print \$1}" | xargs -n1 kill -9 2>/dev/null
  rm -rf "${TMPDIR:-/tmp}"browser-use-user-data-dir-* 2>/dev/null
  osascript -e "tell application \"Google Chrome\"
    repeat with w in windows
      repeat with t in tabs of w
        if URL of t contains \"editor.note.com\" then close t
      end repeat
    end repeat
  end tell" 2>/dev/null || true
' EXIT INT TERM
```

> **重要**: browser-use は起動のたびに一時 `user-data-dir`（`$TMPDIR/browser-use-user-data-dir-*`）で
> 使い捨て Chrome を立ち上げる。これを kill しそびれると Mac のドックに Chrome アイコンが大量に残り、
> 一時フォルダもディスクを圧迫する。`ms-playwright/mcp-chrome` パターンだけでは取りこぼすため、
> 上記の `browser-use-user-data-dir` を狙う ps 経由 kill を必ず含めること。
> （macOS の `pkill -f` は長いコマンドラインを取りこぼすことがあるので ps 経由が確実）

Node.js orchestrator では `process.on('exit')` 等で同等処理を spawn する。

## note は CDP 接続なので、止めるのは自分の daemon だけ

note の公開・更新は `launch-note-cdp.mjs` が開いた専用プロファイルへ `--cdp-url "$NOTE_BU_CDP"` でつなぐ
(`.claude/scripts/note/note-browser.sh` が唯一の入口。`docs/01_技術設計/07_Playwright認証プロファイル.md`「note」)。
この方式では browser-use は Chrome を起動せず、`close` は接続を外すだけなので、上の 3 段のうち daemon の停止だけを行う。
一時 `user-data-dir` の kill と AppleScript のタブクローズは note では行わない (ほかの作業のブラウザやオーナーの Chrome、
起動側のブラウザを巻き込む)。

```bash
browser-use --cdp-url "$NOTE_BU_CDP" close 2>/dev/null || true
pkill -TERM -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null
sleep 1
pkill -KILL -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null
```

シェルスクリプトは `note_session_begin` を呼べば、終了時にこれが走る。ブラウザを閉じるのは `launch-note-cdp.mjs` の Ctrl+C だけ。

## 対象スキル

`post-instagram` / `post-x` / `post-tiktok` 等 browser-use 系全般。`publish-note` は上の「note は CDP 接続」に従う。`fetch-note-metrics` は browser-use を使わない (Playwright の専用プロファイル)。

AppleScript の URL 条件は対象サイトに合わせて調整（note 系: `editor.note.com` `note.com/sitesettings` `note.com/login`）。
