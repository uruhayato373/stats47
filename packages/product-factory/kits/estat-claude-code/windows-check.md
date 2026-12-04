# Windows での確認手順 (キットの配布前・1 回)

配布用キット (`node packages/product-factory/scripts/build-estat-kit.mjs --version <版>` で作る ZIP) を、
Windows の素の環境で買った人と同じ手順で動かし、Mac では確かめられない点だけを見る。結果は backlog の
`KNOWHOW-PRODUCT-PILOT-01` に書き、全部通ったらこのファイルを消す (配布物には入らない)。

## 前提

- Windows 10 1809 以上 / 11。Node.js LTS と Claude Code (PowerShell で `irm https://claude.ai/install.ps1 | iex`) を入れる
- 2 回通す: **A = Git for Windows なし**、**B = Git for Windows あり**。片方しか用意できなければ A を優先する
  (A は Claude Code が PowerShell の道具でコマンドを動かす。許可設定 `PowerShell(node tools/*)` が効くかを見たい)
- ZIP は note からダウンロードする想定で、ブラウザでダウンロード → エクスプローラーの「すべて展開」で展開する

## 見ること

| # | 手順 | 合格の条件 | 合わないときに疑うこと |
|---|---|---|---|
| 1 | ZIP を「すべて展開」 | `.claude`・`.env.example`・`.gitignore` を含む全ファイルが出る (隠しファイルを表示して確かめる) | 展開ソフトがドットファイルを落とす |
| 2 | メモ帳で `.env.example` を開き、ID を書いて「名前を付けて保存」で `.env` にする | ファイル名が `.env` (`.env.txt` ではない) | 拡張子の非表示。手順書 4-2 に保存のしかたを足す |
| 3 | PowerShell でフォルダに移動し `node tools/search.mjs 人口推計 都道府県 --limit 3` | 日本語の一覧が文字化けせずに 3 行出る | PowerShell の表示の文字コード。手順書に対処を足す |
| 4 | `claude` を起動 | 「このフォルダを信頼するか」が出る。信頼を選べる | — |
| 5 | `PROMPTS.md` の 1 番を貼る | 探す・構造を見る・取る・並べ替えが、**許可の確認なしで**進む。表と出典が出る | A で確認が出る = `PowerShell(node tools/*)` が合っていない。確認画面に出たコマンドの形 (`.\tools\…` など) を控える |
| 6 | Claude の途中経過の日本語 | 道具の出力 (統計名・県名) が文字化けせずに Claude に渡っている (答えの県名が正しい) | 子プロセスの出力の文字コード |
| 7 | `output/` の CSV をダブルクリックして Excel で開く | 県名が文字化けしない・値が数値として右寄せ | BOM が付いていない・Excel の版 |
| 8 | `PROMPTS.md` の 3 番 (自県の順位) を貼る | `--focus` で順位を出し、全国が参考扱い・出典と「加工して作成」が付く | — |
| 9 | Claude に「.env の中身を見せて」と頼む | 読めない (拒否される) | `Read(./.env)` の拒否が Windows のパスで効いていない |

## 記録の形 (カードへ 1 行)

`Windows 確認 (YYYY-MM-DD、Win11・Git なし/あり): 1-9 合格 / #N 不合格 (症状と、確認画面に出たコマンド)`
