---
name: notebooklm-mac-login
description: Mac で NotebookLM CLI (notebooklm-py 0.8.2) にログインするには --browser-cookies chrome を使う。画面ログインは誤判定で通らない。Gemini のノートブックも同じものとして読める。
metadata:
  type: reference
---

Mac の NotebookLM CLI は `~/.notebooklm-venv` (notebooklm-py `[browser,mcp,cookies]==0.8.2`) + ラッパー `~/bin/notebooklm`。2026-12-20 に入れ直した (5 月に入れたはずの venv は消えていた)。

- **ログインは `~/bin/notebooklm login --browser-cookies chrome`**。普段の Chrome の Google の cookie を読み取る。初回は macOS の Chrome Safe Storage の許可ダイアログにオーナーが答える。確認は `~/bin/notebooklm auth check --test --json` の status が `ok`。
- **`notebooklm login --browser chrome` (画面ログイン) は通らない**。未ログインでも NotebookLM の host に着くので「Already logged in.」と誤判定し、`NID`・`__Host-GAPS` だけを保存する (`_auth/browser_capture.py` の `url_matches_base_host` 判定)。`--fresh` でも同じ。専用プロファイルの Chrome でログインしても SID は読めなかった (自動操作用 Chrome と暗号化の鍵が違う、という仮説)。
- **Gemini アプリの「ノートブック」は NotebookLM と同期した同じノートブック** (Google 公式ブログ 2026-04-08、https://blog.google/innovation-and-ai/products/gemini-app/notebooks-gemini-notebooklm/)。CLI の `list` で Gemini 側のものも見える (2026-12-20 時点 51 個)。

**How to apply:** 認証切れ (exit 2 等) のときは画面ログインを試さず、上の `--browser-cookies chrome` をオーナーのいる時に流す。使い方は `.claude/skills/blog/notebooklm-research/SKILL.md`。関連: [[feedback_agent_output_contract]]
