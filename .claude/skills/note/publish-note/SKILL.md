---
name: publish-note
domain: channel
description: browser-use CLI で note.com エディタを自動操作し記事を下書き保存または予約投稿する。Use when user says "note投稿", "note公開", "note予約投稿". テキスト・アイキャッチ・タグを自動設定.
disable-model-invocation: true
argument-hint: "<slug> <M/D> <HH:MM> [, <slug2> <M/D> <HH:MM> ...]"
primary_agent: note-manager
---

**4 型の宣言 (必須)**: 作る前に参照型・教科書型・論文型・ノウハウ型のどれか 1 つを決める。型は `data/content/content-types.json` で決まり、`npm run content-types:check` が通らなければ `assignments` に理由つきで足す。正典 `.claude/rules/content-type-standards.md`。

browser-use CLI（Chrome プロファイル経由）で note.com エディタを自動操作し、記事を下書き保存または予約投稿する。**確認プロンプトなし**で全ステップを自動実行する。

## 用途

- `/write-note-section` → `/edit-note-draft` 完了後の記事を note.com に自動投稿
- `/post-note-ranking` で生成した A シリーズ記事を投稿
- 複数記事をバッチで一括予約投稿

## 記事ディレクトリの運用ルール (2026-10-13 更新)

### 未公開ドラフト
本文と画像の正本は R2 だけにある (無料記事は公開 R2、有料記事は private R2 の `note/<vertical>/<slug>/`)。
所在とマニフェストの SHA は記事台帳 `data/note/articles.json` が持つ。
`docs/31_note記事原稿/<vertical>/<slug>/` または `docs/31_note記事原稿/<slug>/` は git に何も置かない作業場で、
`npm run note:article -- checkout <slug>` で取り出し、`npm run note:article -- save <slug>` で R2 へ戻す。
置き場と手順の正典は `.claude/scripts/note/catalog/README.md`。

### 画像 (PNG) の扱い
カバーの保存・採用は `data/note/cover-assets.json` を正本とする。新規記事も `/image-prompt --use-case note-header` の
Codex imagegen文字込み生成 → `prepare-image` → `note:assets import` → 管理画面で採用、を終えてから公開する。
`editor-helpers.sh` は `materialize-cover.mjs <articleKey>` でSHA検証済みの採用版を一時領域へ復元し、アップロード後に削除する。
公開後は記事台帳 `data/note/articles.json` へURLを記録し `note:assets seed` → `note:assets archive --keys <articleKey>` で公開画像を保全し、採用版との画素照合が通れば公開ポインタを採用版へ結ぶ。「Public cover not linked」と出たら原寸で見比べ、同じ画像なら出力された `--reviewed-match <articleKey>:<token>` を足して再実行する (token は採用版・配信版・公開 URL の組に束縛される)。
以下のPNG再生成は本文画像の準備であり、カバー採用の代用にしない。正典は `.claude/rules/note-image-assets.md`。
SVG から作れる PNG は作業コピーで作り直してよい (`note:article save` で保存すると R2 の正本になる)。checkout 直後や公開・更新の前に PNG が無ければ
`npm run note:images:regen -- --slug <slug>` で復元する。ランキング記事 (a-<rankingKey>) の 4 枚は
`node .claude/scripts/note/render-ranking-images.mjs <rankingKey>` で `chart-data.json` から作り直す。契約と機械検査は `.claude/rules/note-image-assets.md`。

### 公開済み記事
**公開後も本文の正本は R2 (`note/<vertical>/<slug>/`) に置き、作業コピーは `note:article save` が消す。**

- **保存**: note.com 公開後、作業コピーに変更があれば `npm run note:article -- save <slug>` で R2 へ保存する (読み戻した SHA を照合し、台帳の `body.manifest` を更新してから作業コピーを消す)
- **公開状態の真実源**: **記事台帳 `data/note/articles.json`** の `status` / `noteUrl` / `publishedAt` (下記「Phase 8 後」手順)。`note-published-urls.json` と `note-draft-index.json` は `generate-note-catalog.ts --apply` が台帳から作る派生インデックスで、手編集しない
- **更新 (update モード) の前に取り出しが必要**:
  ```bash
  npm run note:article -- checkout <slug>
  # → R2 (有料記事は private R2) から作業コピーへ記事ディレクトリの全ファイルを取り出す
  #   作業コピーに未保存の変更があれば止まる (捨てるなら --force)
  # 更新完了後は npm run note:article -- save <slug> で R2 へ戻す
  ```

**画像**: `--update` 時は checkout 後に `npm run note:images:regen -- --slug <slug>` (どの OS でも動く。mac 専用の `.claude/scripts/note/regenerate-svg-png.sh` は旧来の代替) で PNG を再生成してからアップロードする。SVG ソースを持たない旧記事は PNG が唯一のソース。

## 引数（バッチ対応）

### 公開済み記事のカバーだけを変更する場合

本文更新の`--update`とは別に、`.claude/scripts/note/update-note-covers.mjs`を使う。
制作判断は`data/note/cover-policies.json`の最新版、画像はCodex imagegenで文字込み生成する。Claudeによる代作と旧rendererへのフォールバックは禁止。
画像はprivate R2、候補・採用・公開の対応は `data/note/cover-assets.json` を読む。旧9/28版は未回収として記録し、
過去のレビューを現在の候補へ引き継がない。旧manifestを回収した場合も `note:assets import` で未判定版として登録する。
制作・保存の契約は[カタログREADME](../../../scripts/note/catalog/README.md#公開カバーの制作と差し替え)を参照する。

```bash
# /image-prompt --use-case note-header で生成・importまで完了させる
npm run note:assets:validate
# 共通台帳の画像を縮小表示で確認し、正確な候補SHAをレビュー・採用してから検査
npm run note:assets -- review --keys <key> --revision <sha> --status pass --reason <理由>
node .claude/scripts/note/update-note-covers.mjs --keys <key>
# ユーザーが依頼した公開カバー変更を反映（--keys / --limit で限定可能）
node .claude/scripts/note/update-note-covers.mjs --keys <key> --commit
node .claude/scripts/note/verify-cover-refresh.mjs --keys <key>
```

**画像の保存だけで公開カバーに即時反映される**（2026-09-12 UI実測）。「更新する」を押す必要はない。
実際のUIで観測した画像専用POSTを note の専用プロファイルで実行し、本文・タイトル・価格・有料境界・タグ・公開日時のhashを照合する。
カバー専用CLIはどのOSでも`note-session.mjs`の`launchContext`で`.local/playwright-note-profile`を開き、保存済みセッションを取り込んで`current_user.urlname === stats47`を照合する（browser-use とオーナーの Chrome は使わない）。
未ログインなら何も送らずに止まり、入り直しのコマンド`node packages/ops/src/measurement/refresh-session.mjs note`を出す。`human_required`と出たとき・ログイン自体が切れているときは`npm run auth:recover -- note`を使い、開いたブラウザでオーナーがログインする。
`MEASUREMENT_BROWSER_SOURCE=note`指定時は計測基盤のサービス別一時セッションを使い、同じアカウント照合を通す。
終了時は自分が開いたPlaywright contextだけを閉じる。画像の正本と採用は引き続きprivate R2と共通台帳に置く。
通常の本文編集・再公開は行わない。`launch-note-cdp.mjs`を起動している間は専用プロファイルを二重に開けないので、先にそちらを Ctrl+C で閉じる。
応答不明のPOSTは再送せず、journalと記事詳細・配信画像を調べてから復旧する。
途中で止まったバッチは同じ`--keys`で再開する。公開済みの採用版を含めてjournalの識別子を計算し、完了した行は送信しない。
選択範囲を変えて未確認の操作を隠すことはできない。journalの`scope`と元の選択範囲を照合する。
最終検証は全公開記事を再取得し、維持したカバーの不変・新カバーのURL一致・記事内容のhash一致を確認する。

カンマ区切りで複数記事を指定可能:

```
/publish-note a-population-density 3/30 08:00, a-maximum-temperature 3/30 12:00, a-university-count 3/30 18:00
```

各エントリのフォーマット: `<slug> [<M/D> <HH:MM>]`

- **slug**: 記事ディレクトリ名（必須）
- **M/D HH:MM**: 予約投稿日時（任意）。省略時は下書き保存のみ。年は当年を使用

### 既存記事の更新（update モード）

```
/publish-note --update <slug>[, <slug2> ...]
```

`--update` が付いたら **新規作成ではなく既存公開記事の更新**として処理する。
公開済み記事を修正済み draft.md で更新する（価格変更・誤字修正・記述更新の保守用）。
詳細手順は **[references/update-mode.md](references/update-mode.md)** を参照。

- 対象 slug が `data/note/note-published-urls.json` の `articles` に無ければ
  「未公開のため更新不可」で中断
- 本文と本文中画像のみ差し替える。アイキャッチ・ハッシュタグ・価格は触らない
- 有料記事の更新は有料エリア境界の再設定が絡む。**公開更新の依頼がある場合だけ**、Phase 7-Boundaryで境界を設定し、エージェントがscreenshotを目視確認してから同じセッションで確定する。確認できなければ公開せずユーザーへ引き継ぐ（詳細は`references/scheduling.md`）。

## 投稿先アカウント（最重要）

**このスキルの投稿先は `note.com/stats47` 固定。** note のログインは 1 つだけで、Playwright の専用プロファイル `.local/playwright-note-profile` と、同じプロファイルから書き出す保存済みセッション `.local/playwright-note-state.json` の組である（表示名 `stats47` / `stats47jp@gmail.com`）。

- ログインを保つのは `node packages/ops/src/measurement/refresh-session.mjs note`（Mac のキーチェーン。週次の取得 `npm run weekly:collect` の最初でも回る）。公開・更新のスクリプトとこのスキルからパスワードは入れない
- 全 browser-use コマンドは `node .claude/scripts/note/launch-note-cdp.mjs` が開いた専用プロファイルへ `--cdp-url "$NOTE_BU_CDP"` でつなぐ。オーナーの Chrome のプロファイル（旧 Profile 5）や browser-use の一時プロファイルは使わない。`NOTE_BU_CDP` が無ければスクリプトは何も操作せずに止まる
- 専用プロファイルは note 投稿専用。`stats47` 以外の note アカウントをログインさせない
- **Phase 1 でアカウント照合ゲートを必ず通す**（下記 Phase 1 参照）。プロファイル分離だけでは「セッション切れ → 別アカウントで再ログイン」のドリフトを防げないため、実行時照合を保険として併用する
- 過去事故: 2026-05-20 に Profile 1 から誤って `note.com/dobokunote` に 3 本公開した。この照合ゲートはその再発防止策

## 前処理（ブラウザ操作より先に実行）

投稿前に **採用済みの文字込みカバー** と **ハッシュタグ** を用意する。Claudeはカバーを描かず、`/image-prompt --use-case note-header` でCodexへ渡す。どちらも欠けたまま投稿しない。

```bash
# 1. 作業コピーが docs/31 に無ければ R2 から取り出す
npm run note:article -- checkout <slug>

# 1.5. SVG 由来の PNG が作業コピーに無ければ SVG から作り直す (契約 .claude/rules/note-image-assets.md)
npm run note:images:regen -- --slug <slug>
#     ランキング記事 (a-<rankingKey>) の本文画像 3 枚は chart-data.json から作る
# node .claude/scripts/note/render-ranking-images.mjs <rankingKey>

# 2. /image-prompt --use-case note-header の専用経路でカバーを作り、管理画面で採用する
#    旧SVG/Remotionカバー生成は禁止。公開時はmaterialize-cover.mjsが現行仕様・採用版・根拠を照合する。

# 3. ハッシュタグ 99 個を生成 (hashtags.txt)
node .claude/scripts/note/generate-note-hashtags.mjs --slug <slug>
```

- カバー: private R2の採用済み版を `materialize-cover.mjs` で一時復元してアップロードする。
  制作ID・最新版の仕様・元画像・目視確認記録が無い旧画像は公開前に停止する。本文画像の再生成はカバーへ触れない。
- ハッシュタグ: `docs/31_note記事原稿/[vertical/]<slug>/hashtags.txt` に 1 行 1 タグで 99 個。Phase 7 でタグ入力時に使う。
  draft.md のタイトルと本文から Claude が提案し、`lib/note-hashtags.mjs` の検査 (汎用タグ禁止・99 個・形式・年・県名) を通ったものだけを書く。headless `claude` CLI のログインが必要 (`~/.local/bin/claude auth status`)。

## 前提条件

1. browser-use CLI がインストール済み
2. 記事ファイルが存在する: `docs/31_note記事原稿/<vertical>/<slug>/draft.md` または `docs/31_note記事原稿/<slug>/draft.md`
   （存在しない場合は先に `npm run note:article -- checkout <slug>` で R2 から取り出す）
3. note の専用プロファイルが `note.com/stats47` にログイン済み（`npm run note:session:check` で確かめる。切れていたら `node packages/ops/src/measurement/refresh-session.mjs note`）で、`node .claude/scripts/note/launch-note-cdp.mjs` を別の端末で起動してある
4. **有料記事の場合**: frontmatter に `is_paid: true` と `price_jpy: <数値>` を必ず記載。本文には有料境界の目印として `ここから先は有料部分:` 行を入れる（Phase 0 が free/paid に分割するために必要）
5. **ダウンロード商品の場合**: `product_archive` に `.local/geo-products/` 配下の50MB以下のZIP、`product_attachment_after` に有料本文内の見出しを指定する。`prepare-article.cjs` はパス・拡張子・容量・有料設定をfail-closedで検証する
6. **予約投稿**: note プレミアム加入アカウントでのみ可能（通常アカウントでは「日時の設定」が押せない、2026-05-18 確認）

## browser-use 共通設定

```bash
export PATH="$HOME/.browser-use-env/bin:$HOME/.browser-use/bin:$HOME/.local/bin:$PATH"
```

**ブラウザの起動**: 別の端末で `node .claude/scripts/note/launch-note-cdp.mjs` を起動する。保存済みセッションを取り込み、`stats47` のログインを確かめたあとに `NOTE_BU_CDP=http://127.0.0.1:<port>` を 1 行出す。未ログイン・別アカウントなら何も操作せずに終了し、入り直しのコマンドを出す。終わったら Ctrl+C で閉じる。

**全コマンド**: `browser-use --cdp-url "$NOTE_BU_CDP" <command>`（`export NOTE_BU_CDP=http://127.0.0.1:<port>` を先に行う）

- `--session` 指定しない（デフォルトセッション）
- `$BU` 変数は使わない。毎回フルコマンドを書く。`--profile` や `--headed` で別のブラウザを開かない
- シェルから使うときの入口は `.claude/scripts/note/note-browser.sh`（`BU` / `NBU`・排他ロック・照合 `note_assert_account`・後始末）。`publish-new-note.sh` などはこれを通す。`NOTE_BU_CDP` が無い・つながらないときは起動のコマンドを出して止まる
- バッチ実行中はブラウザを閉じない。`close` は接続を外すだけで、ブラウザは `launch-note-cdp.mjs` を Ctrl+C するまで開いている
- 専用プロファイル `.local/playwright-note-profile` を素の Chrome や手書きの起動スクリプトで開かない。`launch-note-cdp.mjs` は、ページのダイアログを browser-use が先に閉じたときに Playwright 側で起きる `Page.handleJavaScriptDialog: No dialog is showing` だけを無視し、ほかの例外では終了する（2026-11-05 に、この例外でブラウザごと終了した）
- 起動している間は、専用プロファイルを Playwright で直接開くスクリプト（`update-note-covers.mjs`・`note:metrics:fetch`・`note:session:check` など）を同時に動かせない

### ⚠️ 必須: 終了時クリーンアップ

`--cdp-url` でつないだ browser-use の `close` は接続を外すだけで、ブラウザを終了しない（browser-use 0.12.2 の `skill_cli/daemon.py` の `shutdown`）。片付けるのは自分の daemon だけにする。オーナーの Chrome のタブ・ほかの作業の browser-use・`launch-note-cdp.mjs` のブラウザには触れない。

**スキル完了時 / エラーで中断時に必ず実行**:

```bash
# 1. 接続を切る（best effort。ブラウザは開いたまま）
browser-use --cdp-url "$NOTE_BU_CDP" close 2>/dev/null || true

# 2. この口につないだ daemon だけを止める
pkill -TERM -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null
sleep 2
pkill -KILL -f "browser_use.skill_cli.daemon .*--cdp-url ${NOTE_BU_CDP}" 2>/dev/null
```

`note-browser.sh` を通すシェルスクリプト（`note_session_begin`）は終了時にこれを自動で行う。すべての公開が終わったら、`launch-note-cdp.mjs` の端末で Ctrl+C を押してブラウザを閉じる。

## 実行フロー概要

```
引数パース → 記事ごとにループ:
  Phase 0: データ読み込み（Node.js）
  Phase 1: ブラウザ起動 → ★アカウント照合ゲート★ → エディタ表示
  Phase 2: アイキャッチ画像（※必ず本文入力前に実行）
  Phase 3: タイトル入力
  Phase 4: 本文入力（一括 ClipboardEvent paste）→ Phase 4-3: URL カード化（自動）
  Phase 5: 挿絵の挿入（目次経由、画像が揃っている場合）
  Phase 5.5: 商品ZIPを指定見出し直後へ添付し、本文上のファイル名を検証
  Phase 6: 下書き保存
  Phase 7: 公開設定（有料価格→有料境界→タグ→予約/即時。有料は境界screenshot目視後に確定）
  Phase 8: 確認スクリーンショット
→ 全記事完了後に必須クリーンアップ（接続を切る + 自分の daemon を止める）→ launch-note-cdp.mjs を Ctrl+C
```

### Phase 1: ブラウザ起動 & アカウント照合ゲート（投稿前に必ず実行）

エディタを開く前に、ログイン中の note アカウントが `stats47` であることを照合する。
**1 記事目の Phase 2 に進む前に 1 回だけ実行すれば足りる**（バッチ中はセッションが変わらないため）。

```bash
# note のアカウント設定ページを開く（ログイン中アカウントのハンドルが分かるページ）
browser-use --cdp-url "$NOTE_BU_CDP" open "https://note.com/settings/account"
browser-use --cdp-url "$NOTE_BU_CDP" state 2>&1 > /tmp/note-acct.txt
```

`state` の出力（または画面）から、ログイン中アカウントの URL ハンドル（`note.com/<handle>`）
またはアカウント名を読み取り、**`stats47` と文字列一致で照合する**。

- 一致 → Phase 2 以降に進む
- **不一致 or 未ログイン → 即座に中断**。1 記事も投稿しない。ユーザーに
  「note の専用プロファイルが note.com/stats47 にログインしていません。投稿を中止しました」と報告し、入り直しのコマンド
  `node packages/ops/src/measurement/refresh-session.mjs note`（`human_required` と出たとき・ログイン自体が切れているときは `npm run auth:recover -- note`）を添えて終了。パスワードを入れて続行しない
- これはモデルの裁量判断ではなく**決定的な文字列照合**。曖昧なら必ず中断側に倒す

> アカウント設定ページの DOM 構造が変わっていてハンドルが読めない場合も、
> 「確認できなかった」= 中断とする（安全側）。憶測で続行しない。

### 既存記事の更新（update モード）

`--update` 指定時は新規作成フローの代わりに update モードで処理する。
既存記事の編集画面を開き、本文を全消去 → 修正済み本文を再 paste → 画像再挿入 → 「更新」。
詳細手順は **[references/update-mode.md](references/update-mode.md)** を参照。

### Phase 0-6, 8: エディタ操作

詳細手順は **[references/editor-operations.md](references/editor-operations.md)** を参照。

主なポイント:
- **Phase 0**: Node.js スクリプトで draft.md を読み込み、frontmatter から `title` / `is_paid` / `price_jpy` 抽出、本文を「ここから先は有料部分:」行で free/paid 分割、セグメント分割（URL vs テキスト）して `/tmp/note-data-<slug>.json` に出力
- **Phase 0 ガード（未検証の断り書き）**: 本文に「検証状況」「この制作環境では」「実機確認は未了」など、作り手が試していないことを読者に断る文が残っていたら公開しない。`publish-new-note.sh` と `patch-note-paid-landing.mjs` が `lib/unverified-disclosure.mjs` で機械的に止める。操作手順・商品は実際に試して画面と結果を本文に入れてから公開する。未検証の範囲を明示して公開する運用は採らない (2026-10-24 に Excel 記事など 17 本が断り書きを残して公開された)。公開済み全記事は週次の `npm run note:unverified:audit` が検査する
- **Phase 0 ガード（マガジン URL 未注入チェック）**: 本文に未注入プレースホルダー `{{MAGAZINE_URL}}` が残っていたら、その記事は**公開せず中断**する。回遊フッタの `{{MAGAZINE_URL}}` は公開前に `inject-magazine-url.cjs` で実 URL に置換しておく必要がある（未置換のまま公開するとプレースホルダー文字列がそのまま記事に出る）。バッチ中の 1 記事が該当した場合、その記事だけスキップし他は続行してよい
- **Phase 2**: アイキャッチは**必ず本文入力前**に実行（本文入力後はスクロール位置がずれてボタン検出に失敗する）
- **Phase 4**: 全セグメントを 1 つの文字列に連結し **1 回だけ** ClipboardEvent paste（`type` は markdown 変換しない。連続 paste 不可）。本文は `window.__nb` に**チャンク分割注入**してから paste 発火する（一括 eval は大きい本文で daemon ペイロード上限に当たりタイムアウト）。
- **Phase 4-3（URL カード化・自動）**: paste 後に plain text の URL 行を OGP リンクカードへ自動変換する。各 URL の text node を eval(Selection API) で発見 → 行末にキャレット → 実 Enter キー送出 → 4 秒待機（既知の手動レシピを自動再現）。詳細・フォールバックは [references/editor-operations.md](references/editor-operations.md) §4-3。**初回 live で 1 記事のカード化を検証**（DOM 変更時はカード要素セレクタを更新）
- **Phase 5**: 目次からセクションにジャンプし、見出し直後にメニューから画像挿入
- **Phase 5.5（商品添付）**: `product_archive` がある場合だけ`ins_file`を使う。指定見出し直後へZIPを置き、ファイル名・容量・本文表示を確認する。添付失敗時は有料記事を公開しない
- **Phase 8.5（有料原稿保全）**: 公開済み有料原稿はgitにも公開R2にも置かない。台帳の`body.store`が`r2-private`の記事は、`npm run note:article -- save <slug>`が記事ディレクトリの全ファイル（原稿・画像）を`stats47-private`へ保存し、読み戻したSHAを照合してから台帳の`body.manifest`を更新する。公開R2には販売メタ`public.json`も新規に作らない。`product_archive`が指す商品ZIP（`.local/geo-products/`）は記事ディレクトリの外にあるため、`save`の保存対象に含まれない
- **有料原稿の取り出し**: `npm run note:article -- checkout <slug>`。台帳の`body.store`が`r2-private`なら private R2 から全ファイルを作業コピーへ取り出す

### 公開済みカードの修復と商品導線

- 商品の公開状態・販売URLは最新の `data/note/articles.json` を読む。作業前に共有ブランチの更新を確認し、古いローカル台帳の下書き判定で再公開しない。
- 商品対応は `magazines.json` の `paidProductId` → product-factory の note mapping → 公開済み有料記事で解決する。旧ココナラページや手書きURLへ戻さない。
- 空白カードと旧商品カードは `npm run note:cards:repair-native -- --slug <key> --commit` で修復する。全件は `--all --commit`。既定は変更しない検査で、日照時間→記録済みPV順に処理する。
- 新規公開・本文更新の後も同じ記事単位の修復コマンドを実行する。本番検証済みの画像台帳がある場合、通常修復でも所有する外部カードへ画像版`s47_ogp`を適用し、noteが返した画像を採用版と照合する。未配信の画像版は適用しない。同じURLの埋め込みキー再登録だけでは旧OGPが残るため、匿名表示の検査まで通して完了とする。
- 保存後に外部画像が`assets.st-note.com/production/uploads/ext/`へ置き換わった場合は、元画像のSHAと配信画像の画素を`card-image-refresh.mjs`で照合する。マガジンは検証済み原本と、OGPで指定された縮小JPEGを区別する。URL変更だけで失敗扱いにせず、旧画像を許容するために照合条件を緩めない。保存済みのjournalは画像照合から再開し、未確定の公開要求を再送しない。
- `lib/native-cards.mjs` がnote標準の埋め込み登録を行う。HTML内のURL・figure・独自キーだけでは成功としない。公開後は対応キーの登録と匿名ブラウザの表示を検査する。
- 既存下書きは公開本文と別にバックアップし、公開済み本文だけを修正した後に復元・一致照合する。応答不明はjournalと公開本文のSHAを照合し、再送しない。
- noteの取得APIの`index`は見出し配列、保存APIの`index`は表示有無のbooleanである。空配列を`Boolean([])`でtrueにしない。`publish-card-body.mjs`で公開版の表示有無を送信前に固定し、下書き復元後は本文・題名・境界・目次配列まで照合する。回遊更新で下書きの目次が公開版と異なる場合は停止する。

### Phase 7: 公開設定（有料設定・タグ・予約投稿）

詳細手順は **[references/scheduling.md](references/scheduling.md)** を参照。

実行順序: 公開に進む → **Phase 7-Pricing**（有料時のみ）→ **Phase 7-Boundary**（有料時のみ）→ Phase 7-Tags（ハッシュタグ）→ Phase 7-Schedule（予約 or 即時）

主なポイント:
- **Phase 7-Pricing**: `is_paid=true` + `price_jpy>0` のときだけ実行。有料ラジオをクリック → Shadow DOM 内 `<input id=price>` に JS で価格を上書き（`type` 不可: 初期値 300 と連結される）
- **Phase 7-Boundary（有料境界・自動・2026-06-16 実機確定）**: 「有料エリア設定」ボタン → 境界設定画面で **`segmentsPaid[0]` の先頭見出しを錨**に有料ラインを自動設定。✅ **境界画面 DOM は確定済（update 11 本 + 新規 2 本連続成功）**。⚠️ **誤露出防止で最終「投稿/更新」前に境界を screenshot で目視確認**してから押す（エージェントが Read で screenshot 検証後に押下して可）。詳細は [references/scheduling.md](references/scheduling.md) Phase 7-Boundary
- **Phase 7-Tags**: ハッシュタグは `hashtags.txt` から読んで入力する（**1 個ずつ click→type→Enter**。まとめて type すると combobox の value に連結され失敗）。note の実機上限は 99 タグ。`hashtags.txt` の 99 行を使い、公開後に API で 95 個以上を確認する。
  ```bash
  cat docs/31_note記事原稿/[vertical/]<slug>/hashtags.txt
  ```
  `hashtags.txt` が無い場合は投稿を中断し `generate-note-hashtags.mjs` を先に実行する。
- 「公開に進む」→ タグ入力（上記 Phase 7-Tags）→ マガジン追加 → 日時設定 → 投稿
- ★**エディタ操作の実体は関数ライブラリ `.claude/scripts/note/editor-helpers.sh`**（`source` して `process_article`（update）/ `new_post_cover_title`+`ins_img`+`ins_file`+`new_post_tags`+`new_post_magazine`+`paid_setline_from_settings`（新規）/ `do_update`）。新規有料記事は`publish-new-note.sh ... --prepare-publish`で境界 screenshot まで進め、エージェントが目視してから同じセッションで`--commit-publish`を実行する。手書きせずこれを使う
- 予約日時が指定されていない場合でも Phase 7 で**即時公開**が可能（「今すぐ公開」ボタンをクリック）。日時設定をスキップして直接「今すぐ公開」を選ぶ
- 日時も即時公開も有料設定も不要な場合（下書き保存のみ）は Phase 7 全体をスキップ

### 公開済み記事のハッシュタグ専用更新

本文の差し替えを行わず、公開済み記事のタグを記事に合う 99 個へ置き換えるときは、提案と反映の 2 段で行う。
タグの正本は台帳 `note.hashtags` (git の `data/note/hashtags.json`。記事の ID ごとに 1 行)。穴埋め用の汎用タグ (`#毎日note` `#スキしてみて` 等) は使わない。

```bash
# 1. タイトルと公開本文から Claude がタグ 99 個を提案し、検査 (lib/note-hashtags.mjs) を通ったものだけ保存する
#    (headless `claude` CLI のログインが必要。本文が変わっていない記事は飛ばす)
node .claude/scripts/note/propose-note-hashtags.mjs --slugs <slug1,slug2>

# 2. 棚卸しのみ (公開中のタグが承認済みの集合と一致するか)
node .claude/scripts/note/update-published-hashtags.mjs --all --audit-only

# 3. 反映 (承認済みの集合と違う記事だけ置き換える。有料記事は --include-paid)
node .claude/scripts/note/update-published-hashtags.mjs --slugs <slug1,slug2> --include-paid
```

- Phase 1 の `stats47` アカウント照合は省略しない
- 検査は、ちょうど 99 個・重複なし・形式 (`#` 1 つ、空白/ハイフンなし、数字だけでない、25 文字以内)・汎用タグなし・記事に出てこない年のタグなし・タイトルの県名タグありを見る
- 今のタグは残さず、承認済みの 99 個に置き換える。承認ファイルが無い記事は fail-closed で止める
- 公開版の再編集 URL（`?draft_reedit=true`）から開き、送信前の無料本文が現在の公開版と一致することを検証する
- 未公開下書きがある記事は fail-closed で停止し、下書きを公開・破棄しない
- 有料記事は既存境界が選択済みであることを検証し、`/tmp/stats47-note-hashtag-boundaries/` に screenshot を保存する
- 更新前後で価格・有料境界・note が送信した無料本文を照合し、更新後の公開タグの集合が承認済みと一致しなければ失敗とする

### 保存済みの下書きを 1 本だけ公開する（無料の一般記事・browser-use 不要）

note に下書きがあり、原稿が公開 R2 に保存済みの無料記事は、次の 1 本で公開・照合・台帳の記録まで行う。公開はオーナーの依頼があった記事だけにする。

```bash
node .claude/scripts/note/launch-note-cdp.mjs --port 9333   # 別の端末で開いたままにする。終わったら Ctrl+C
export NOTE_BU_CDP=http://127.0.0.1:9333
node .claude/scripts/note/publish-draft.mjs --key <記事キー> --note <下書きの番号>            # 確認だけ
node .claude/scripts/note/publish-draft.mjs --key <記事キー> --note <下書きの番号> --commit   # 公開
```

- 題名・本文・リンクカード・画像の数・表紙・無料・タグ（`hashtags.txt` の先頭 30 個。note の上限）のどれかが R2 の原稿と違えば、公開せずに止まる。note 側で直した下書きは、同じ直しを原稿に入れて `npm run note:article -- save <記事キー>` してからやり直す
- 「投稿する」は 1 回しか押さない。公開を確認できずに止まったら、note の記事一覧で状態を見てから同じコマンドをやり直す（公開済みなら、押さずに照合と記録だけを行う）
- 記事台帳と表紙台帳への記録は道具が行う。このあとは下の手順 3 と 5 だけを行い、手順 5 には `data/note/cover-assets.json` も渡す
- 専用プロファイル（`.local/playwright-note-profile`）の無い worktree では、起動だけ元の checkout の `launch-note-cdp.mjs` を使う

### Phase 8 後: 公開記録を記事台帳に書く（★真実源への書き込み）

記事を公開（即時公開 or 予約投稿）したら、**記事台帳 `data/note/articles.json` の該当レコードに
`status: "published"` / `noteUrl` / `publishedAt` を書く**。書き込みは `lib/article-ledger.mjs` の
`updateArticleLedger` を通す（Schema・キー重複・マガジン参照を検査してから書く）。
公開記録を R2 `draft.md` の frontmatter に書き戻す旧手順（`migrate-note-frontmatter.mjs`）と、
`build-note-published-index.mjs` による索引の再構築は 2026-10-13 に廃止した。

```bash
# 1. 公開 URL を取得（Phase 8 のブラウザ URL バー or 確認画面から）
NOTE_URL="https://note.com/stats47/n/nXXXXX"
SLUG="<slug>"
PUBLISHED_AT="YYYY-MM-DD"

# 2. 記事台帳の該当レコードに公開記録を書く
NOTE_URL="$NOTE_URL" SLUG="$SLUG" PUBLISHED_AT="$PUBLISHED_AT" node --input-type=module -e '
import { updateArticleLedger, findLedgerArticle } from "./packages/ops/src/note/article-ledger.mjs";
updateArticleLedger((l) => Object.assign(findLedgerArticle(l, process.env.SLUG),
  { status: "published", noteUrl: process.env.NOTE_URL, publishedAt: process.env.PUBLISHED_AT }));'

# 3. 派生インデックス (note-published-urls.json / note-draft-index.json) を台帳から作り直す
npx tsx .claude/scripts/note/catalog/generate-note-catalog.ts --apply

# 4. 作業コピーに変更があれば R2 へ保存する (台帳の body.manifest も更新される)
npm run note:article -- save "$SLUG"

# 5. 台帳と索引を commit し、commit が通ったときだけ push する (git commit と git push を別々に打たない)
bash .claude/scripts/note/commit-publish-record.sh "chore(note): <記事> の公開を台帳へ記録する" \
  data/note/articles.json data/note/note-published-urls.json data/note/note-draft-index.json
# (手順 2〜4 が git status にほかのファイルを出していたら、そのファイルも後ろへ足す)
```

- 手順 5 の最後の 1 行 `PUBLISH_RECORD: ...` を公開の報告へそのまま写す。`PUBLISH_RECORD: FAILED commit` は pre-commit が止めたという意味で、push は実行されておらず、公開記録は手元にしか無い。原因を直して同じコマンドをやり直し、直せなければ `FAILED` の行のまま報告する（「記録済み」と書かない）

- **下書き保存のみ**（公開していない）の場合は上記不要
- 台帳に無い記事は `findLedgerArticle` が止める。新しい記事は公開前に台帳へレコードを足しておく（手順は `.claude/scripts/note/catalog/README.md`「作業手順」）
- `note-published-urls.json` と `note-draft-index.json` は手編集しない。下書きから公開への移動も台帳の `status` を変えて `--apply` するだけで反映され、`npm run note:catalog:check` がずれを止める

- **ClipboardEvent 制約**: 最初の1セグメントのみ ClipboardEvent でペースト可能。2回目以降は `type` コマンドを使う
- **URL カード変換待機**: URL 入力後は **4秒待機**必須。カード変換完了前に次の入力をするとレイアウトが壊れる
- **要素インデックスは毎回変わる**: state で都度確認。ハードコードしない
- **state 呼び出し最小化**: 1回の state で複数要素を検索する。`type`/`keys` の後は state 不要

## トラブルシューティング

公開済み記事の空白リンクカードは `npm run note:cards:audit -- --browser-verify --output data/note/card-visibility-latest.json` で全量監査する。ブラウザ確認に失敗した記事があれば同じ出力を入力に `--retry-unknown-from data/note/card-visibility-latest.json` で失敗分だけ再検証する。`unknownCards` が残る場合は修復対象にしない。

Mac の `stats47` 専用プロファイルを `npm run note:session:check` で確認し、`npm run note:cards:repair-batch -- --max-articles 1 --max-cards 2` で対象を表示、`--commit` を付けて小分けに更新する。各カードの公開後検証に失敗したら journal (`.local/note-card-repair-journal.json`) を確認し、記事の下書きを回復するまで再実行しない。カード前の空段落はカードを公開した後に `npm run note:cards:compact-spacing -- --note-key n... --commit` で記事単位に詰め、再監査で `emptyCards=0` と `spacingIssues=0` を確認する。

要素検索ヘルパー（`find_idx` / `find_idx_retry`）、実証済みの要素パターン、state 最小化ガイドライン、エラーハンドリングの詳細は **[references/troubleshooting.md](references/troubleshooting.md)** を参照。

**マガジンの所属照合と UI 変化時の調査** (すべて read-only・永続プロファイルを再利用):

```bash
node .claude/scripts/note/fetch-note-magazines.mjs     # note.com の既存マガジン一覧 (カタログ照合用)
node .claude/scripts/note/fetch-magazine-members.mjs   # 各マガジンの所属記事を取得し、catalog の割当と突合
node .claude/scripts/note/probe-magazine-ui.mjs        # マガジン管理 UI の DOM 調査 (note の UI が変わって操作が壊れたとき)
node .claude/scripts/note/probe-magazine-create.mjs    # マガジン作成フォームの調査
node .claude/scripts/note/probe-create-form.mjs        # 「投稿」ドロップダウン経由の作成フォームの対話調査
```

## 参照

- browser-use CLI: `browser-use --help`
- note 記事テンプレート: `/post-note-ranking` スキル
- note 記事執筆: `/write-note-section` スキル
- note 記事編集: `/edit-note-draft` スキル
- エディタの操作: `.claude/skills/note/publish-note/references/editor-operations.md`


## 公開済みの記事の価格を変える

価格は `data/products/price-history.json` に実験と変更を書いてから `node .claude/scripts/note/update-note-price.mjs --experiment <ID> [--key <記事キー>]` で確かめ、`--commit` で適用する。本文・有料の境界・添付・タグは公開版のまま送り、読み戻しで価格だけが変わったことを確かめる。適用後に `cd apps/web && NODE_OPTIONS='--conditions react-server' npx tsx scripts/generate-product-storefront.ts` で商品ページの価格を作り直す。

## 公開済み有料記事の無料部分を後から補強する (2026-09-20)

出典・対象読者・わかること・サンプル画像・サイト導線を、editor を使わず PUT パッチで足す。契約は
`.claude/rules/sns-content-standards.md` §2-7b、検査は `npm run note:circulation:audit` の `paid_*`。

```bash
node .claude/scripts/note/build-csv-sample-image.mjs --csv <csv> --out .local/paid-landing/<key>/sample-analysis.svg --rows 6
node .claude/scripts/note/patch-note-paid-landing.mjs --slug <key>          # dry-run (所有者 API の無料部分 == 公開 API を確認)
node .claude/scripts/note/patch-note-paid-landing.mjs --slug <key> --commit # 画像 upload → PUT → live 9 項目検証
```

spec は `data/note/paid-landing/<key>.json` (形の契約は `data/note/paid-landing.schema.json`)。LLM に書かせた場合も、spec の数値が本文に無いと
`findUnsupportedNumbers` が止める。
