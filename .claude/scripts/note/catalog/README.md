# note 記事の管理 (台帳・本文・作業場)

note の全記事 (公開済み + 下書き) を、**記事 ID (key) の台帳 1 つ**と **R2 の本文**で管理する。
管理者は **note-manager** agent。2026-10-13 に TS カタログ・docs/31 の git 管理・CI 同期を廃止してこの形にした。

台帳の `status: "draft"` は **Git上で制作中の未公開記事**を表す。note.comエディタに保存された下書きとは別の集合であり、件数を「note.comの下書き件数」として報告しない。管理画面 `/content/note` は本文・重複題名・販売条件・カバーの公開ゲートをGit/R2台帳から表示し、note.comの下書き実数を推測しない。

## 何がどこにあるか

| データ | 正本 | 形 |
|---|---|---|
| 記事の ID と編集メタ (vertical / series / magazine / 有料・価格 / 状態 / noteUrl / 公開日 / 送客先) と**本文の所在** | `data/note/articles.json` | git の JSON + `articles.schema.json` |
| マガジン定義 (名称 / 有料無料 / 束ねる vertical / URL / 商品導線) | `data/note/magazines.json` | git の JSON + `magazines.schema.json` |
| 本文と画像 (draft.md・SVG・PNG・chart-data.json など記事ディレクトリの全ファイル) | **無料 = 公開 R2・有料 = private R2** の `<r2Path>/` | R2 |
| 保存の履歴 (ファイル名→SHA のマニフェスト・上書き前の旧ファイル) | private R2 `note-archive/manifests/<key>/<sha>.json`・`note-archive/blobs/<sha>` | R2 (不変) |
| カバー画像 (候補 / 採用 / 公開の対応) | private R2 + `data/note/cover-assets.json` (版の記録は `data/note/cover-records/<key>.json`) | 下の「公開カバー」 |
| カバーのカテゴリ方針・プロンプト (`NCP-*` と版) | `data/note/cover-policies.json` + Schema | git の JSON |
| 記事の制作ID (`NCI-*`)・コピー・題材・根拠 | `data/note/cover-records/<key>.json` の `production` | 画像台帳に統合 (読み書きは `lib/cover-assets.mjs`) |
| 有料記事の無料部分の文言 | `data/note/paid-landing/<key>.json` + `paid-landing.schema.json` | git の JSON |
| 公開 URL の索引・下書き索引 | (派生) `data/note/note-published-urls.json`・`note-draft-index.json` | `generate-note-catalog.ts` が台帳から作る |

- **docs/31_note記事原稿 は作業場**で、git に何も置かない (`.gitignore` 済み)。作業コピーは `checkout` で取り出し、
  `save` で R2 へ戻すと消える。git には台帳 (所在とマニフェストの SHA) だけが残る。
- 本文の所在 `body.store` は 2 種類。`r2-public` (無料記事)・`r2-private` (有料記事)。公開済みの記事は本文のマニフェストが必須 (旧 `note-only` は 2026-11-23 に廃止)。
  **有料記事を `r2-public` にする台帳は Schema が拒否する。** `body.manifest` が null なのは「まだ保存していない」記事
  (本文未作成の下書きなど)。公開済みで null は検査が止める。
- `catalog/index.ts`・`magazines.ts` は台帳を読んで型を付けるだけの層。`NOTE_ARTICLES[].r2Body` は台帳に書かない派生値
  (`body.manifest` があれば true)。

## 作業手順 (`npm run note:article -- <command>`)

```bash
npm run note:article -- status                     # 台帳の所在と、作業コピーが保存済みと同じか (通信なし)
npm run note:article -- checkout <key>             # R2 → docs/31 の作業コピー (未保存の変更があれば止まる。捨てるなら --force)
# … 作業コピーを編集・画像を生成・note へ公開 …
npm run note:article -- save <key>                 # 作業コピー → R2 (読み戻し SHA 照合) → 台帳の manifest 更新 → 作業コピー削除
npm run note:article -- verify [--keys a,b] [--deep] [--record]   # 台帳と R2 の照合 (--deep は全ファイルの SHA)
npm run note:article -- adopt <key>                # 台帳の外で R2 に置かれた本文を、そのまま台帳に取り込む
```

- **新しい記事**: 台帳に 1 レコード足す (状態 `draft`・`body: {store, manifest: null}`) → 作業コピーを作る → `save`。
  家計シリーズは `build-kakei-catalog-entries.mjs`、商品の販売記事は product-factory の `promote` が台帳レコードを作る。
- **教材 (参考文献) の企画から作るとき**: `npm run reference:expansion -- pending --channel note` で未着手の企画を読み、記事にしたら
  `record --status done --target note:<key>`、見送るなら `declined --reason` を記録する (正典 `reference-source-standards.md` §5)。
- **公開したとき**: 台帳の `status: "published"`・`noteUrl`・`publishedAt` を書き、作業コピーに変更があれば `save`。
  公開記録を R2 の draft.md frontmatter に書き戻す旧手順 (`migrate-note-frontmatter.mjs`) は廃止した。
- **有料記事**: `save` が最初から private R2 に保存する。公開 R2 には何も置かない
  (旧 `publish-paid-note-private-r2.ts` が置いていた `public.json` は読み手が無く、新規には作らない。既存分は検査が許容する)。
- **別の端末**: `git pull` で台帳を合わせてから `checkout`。他の端末が先に保存していて R2 の実体が台帳の記録と違うと、
  `save` は上書きせずに止まる。
- 書き込みは `lib/article-ledger.mjs` の `updateArticleLedger` / `writeArticleLedger` だけ (Schema・キー重複・マガジン参照を検査してから書く)。
  派生インデックスは台帳を変えたら `npx tsx .claude/scripts/note/catalog/generate-note-catalog.ts --apply`。
  PR と pre-commit は `--check` で台帳とのずれを止める。

## 検査

| 検査 | 入口 | 場所 |
|---|---|---|
| 台帳の Schema・参照整合・title 重複 | `npm run note:catalog:validate` | PR (note Catalog Contract Gate) |
| 派生インデックスが台帳と一致 | `npm run note:catalog:check` | PR・pre-commit |
| docs/31 に追跡ファイルが無い | `npm run note:images:audit` | PR・pre-commit |
| 公開 R2 の本文・生成 AI 背景の実在 | `npm run note:images:audit -- --verify-r2` | 週次 (週次レビューの `npm run weekly:audits` の note-circulation) |
| 台帳と R2 (private を含む) の照合 | `npm run note:article -- verify` | 週次 (note-circulation の `ledger-r2-verify`・Mac の `.env.local` の S3 認証)。`--deep` は手で回す |
| 保存・衝突・退避の仕組み | `npm run note:article:test` | PR |

`validate-note-catalog.ts` の規則: **error** は key 重複 / 未登録マガジンキー / マガジンの vertical 不一致 / published なのに noteUrl 無し、
**warn** は title 重複の疑い / 有料マガジンに無料記事 / isPaid だが priceJpy 未設定 / stats47Targets が KNOWN_RANKING_KEYS に不在。

## 本文が note.com にしか無い記事 (廃止・2026-11-23)

以前は `body.store: "note-only"` で「本文が note.com にしか無い回収待ち」を表していた (2026-10-13 時点 73 本)。
2026-11-23 に調べると 72 本は 7 月の取り込みの出力が公開 R2 にすでにあり、台帳の記録のほうが古かった。
72 本は `npm run note:article -- adopt <key>` で R2 の本文をそのまま台帳に取り込み、1 本は note.com から取り直して `save` した
(`restore-from-notecom.py`。note の ID は記事の URL の末尾から取る)。
`note-only` は語彙から外し、公開済みの記事は本文のマニフェストが無いと Schema が止める (NOTE-BODY-RECOVERY-01)。
同題の記事が 2 本あれば同一記事の再投稿の疑いがある (`validate` の title 重複 warn)。本文を照合して統廃合する。

## マガジン運用 (「類似記事を無料マガジンに束ねる」)

- 無料キュレーション (`isPaid: false`) は回遊導線で、有料記事を含めてよい。有料メンバーシップ (`isPaid: true`) は有料記事を束ねる収益ライン。
  koumuin 系の有料マガジンは note.com の buy-once 型で無料記事も束ねる (validate の「有料マガジンに無料記事」warn は想定内)。
  `koumuin-claude-code` は stats47-note に回収された旧 URL の有料メンバーも販売継続中。
- stats47-note は e-Stat 17 カテゴリに 1:1 対応する `s47-*` マガジン + 行動者率クラスタ `s47-sports-culture` で束ねる。
  新しい記事は既存のカテゴリマガジンに足す。一括割当は `assign-magazines-by-title.mjs` (タイトル分類・決定的)。
- `s47-kakei-reading` (2026-09-06 新設) は軸が違う「方法のマガジン」で、家計調査の支出額の読み方 (県別プロファイル 47 本と
  読み違いを正す論点記事) を束ねる。分類側 (`s47-economy`) は県別ランキング型の記事を持ち続け、粒度を壊さない。
- 手順: `magazines.json` に定義 → 記事レコードの `magazine` を設定 → `validate` → note.com でマガジンを作ったら `noteUrl` を書き戻す。

公開記事のカバー状態は`npm run note:covers:audit`で測定する。カタログと公開一覧の和集合を
v3記事詳細APIで確認し、一覧サムネイルに代用された本文画像を設定済みと誤認しない。
`data/note/evidence/note-cover-audit-latest.json`が最新の観測結果（時刻・完全性付き）であり、
カバー状態を記事台帳に手入力して同期しない。終了コードは0=合格、1=未設定/集合差分、2=不完全。

カバーと新しいインプレッション/PVの突合は`npm run note:metrics:fetch`を使う。
`data/note/dashboard/cover-metrics-latest.{json,csv}`へ公開記事の棚卸しを出力する。
期間内に一覧行がない記事は指標nullで残し、全体をincompleteとする。旧viewsへ変換しない。
収集契約・期間指定は[fetch-note-metrics](../../../skills/analytics/fetch-note-metrics/SKILL.md)を参照する。


## 制作IDを使ったポップなカバー

新方式は8カテゴリの最新版方針・共通プロンプトから、記事ごとに日本語を含む完成画像をimagegenで作る。管理画面 `/channel/note/covers` で
カテゴリ方針・制作IDを確認し、コピー、補足、描く題材、本文の根拠を保存する。「制作仕様をダウンロード」で
方針の版と入力を固定したJSONを受け取り、画像担当へ渡す。記事本文の確認を省いてタイトルから数値を推測しない。

構図と必須確認は `data/note/cover-policies.json` の `visualRules` が正本。全分類で人物・顔・手・キャラクター・擬人化を禁止し、補足も幅320pxで確認する。

| カテゴリ | 主役 |
|---|---|
| 県別家計 | 検証済みの県の主域輪郭＋県名。対象都市・年・世帯区分を補足に必須掲載。生活の題材は小さく1点まで |
| 問い型ランキング | 問いに対応する具体物1点 |
| 比較型ランキング | 比較する具体物2点 |
| 統計解説 | 記事の概念に対応する具体物1〜2点。因果を創作しない |
| 自己紹介・自治体実務 | 本文に即した資料・作業道具 |
| データセット・Geo | 提供する資料や作業の用途。架空の収録内容・分析地図は描かない |
| 配色・可視化 | 画材・色紙。配色見本の数値や図は創作しない |

県別家計は `brief.dataScope` に `place/year/households` を保存する。県は記事keyから決定し、`cover-geography.mjs` が既存の
`apps/remotion/public/prefecture.topojson` から参照PNGを作る。**主域の最大ポリゴンだけを使い、遠隔離島は省略する地域識別用の絵**で、
県全域の観測図・統計塗り分けではない。輪郭は原寸で参照と照合する。imagegenに県形を想像させない。

```bash
npm run note:cover-production -- seed                   # 新しい記事に固定IDを追加
npm run note:cover-production -- validate               # 方針・カテゴリ・台帳参照を照合
npm run note:cover-production -- list                   # IDと記事key・制作状況
npm run note:cover-production -- export --id NCI-00001 --output /tmp/request.json
# 最大10件。再実行は同じID集合・ディレクトリで、generation-pendingだけ生成する
npm run note:cover-production -- export-batch --ids NCI-00133,NCI-00106 --output /tmp/note-cover-batch
# 保存済み仕様のimagePromptで日本語込みの完成PNGを生成し、原寸・幅320pxを目視確認
npm run note:cover-production -- prepare-image --request /tmp/request.json --image /tmp/generated.png --review /tmp/review.json --output /tmp/new-cover
npm run note:assets -- import --manifest /tmp/new-cover/manifest.json
```

Windowsの一時パスは `$env:TEMP` 配下を使う。出力先は新しいディレクトリを指定する。
`review.json` は `planSha256`・`sourceSha256`・`tool: "imagegen"`・実際に使った全文 `prompt`・`checkedAt`・
`original: true`・`thumbnailWidth: 320`・`textBounds/textOverlap: "pass"`・目視で読んだ全文の配列 `transcription`・`reason` を持つ。
最新版は `policySnapshot.visualRules.checks` の各IDについて `checks: { "noCharacters": "pass", ... }` を必須とする。
地図付き仕様はexportされた `NCI-xxxxx-map-reference.png` をimagegenの参照画像として渡し、`referenceSha256` をreviewへ記録する。
`prepare-image` に同じPNGを `--reference` で渡す。参照画像もprivate R2へ保管し、採用・公開の読み戻しで照合する。
transcriptionはカテゴリ名、見出しの各行、補足の各行、署名の順。指定外の文字も点検し、修正画像は新しいSHAで再確認する。
機械処理は画像SHA・コピーとの一致・検査記録を照合する。画像中の日本語そのものを自動検証したとは扱わない。
生成原本を保持し、文字を切り取らず1280×670へcontainで正規化する。完成版の幅320px画像も出力する。
原本・完成画像・生成プロンプト・方針・目視確認をprivate R2へ保管し、読戻し後に候補登録する。
旧方針v1と生成済み画像は履歴として読み取れるが、新たなrender/import/採用/公開は拒否する。全カテゴリ・新規記事もCodex imagegenに統一する。
`export-batch` は確認済みの候補登録を台帳から判定し、未生成・生成失敗・修正依頼分だけを `generation-pending` とする。
生成ツールが失敗した記事は候補登録しない。同じバッチを再exportして再開し、別モデルや旧rendererで穴埋めしない。
入力・素材・方針が変わったバッチは上書きせず停止する。新しい制作内容を保存し、新しい一時ディレクトリへexportする。

管理画面を再読込すると候補を比較できる。「確認結果・修正指示」を入力して「この画像を採用」または「修正を依頼」を押す。
「次の記事を確認」で同じ絞り込み内を順番に進める。公開済み/下書きの範囲、制作状況、制作IDでも絞り込める。
`?view=gallery&ids=NCI-00215,NCI-00118` のようにID集合を渡すと、今回の対象だけを固定して修正前後を比較できる。
コピーや方針が変わると以前の候補は採用できず、新しい候補が必要になる。公開済み画像は採用操作だけでは変わらない。
noteへの差し替えは下の既存公開工程を使う。候補ごとの目視確認を省略して一括採用しない。

方針は同じ `NCP-*` に新しいversionを追加する。既存版は削除せず、未着手記事はseed、編集中の記事は制作内容保存で最新版へ更新する。
新記事は `generate-note-catalog.ts --apply` が制作IDも同期する。Claudeはカバーを描かず、`/image-prompt --use-case note-header` からCodexへ渡す。
効果は未計測。全記事を一度に替えず、まずカテゴリごとに代表記事を確認して進める。

## 画像専用更新の実装

旧 `generate-cover-refresh.ts` / `generate-note-covers.mjs` / 公務員記事カバーCLIは実行時に停止する。
旧画像の履歴・公開版は保全するが、制作内容が未入力の記事も旧manifestのimport・採用・再公開はできない。
本文チャートの再生成はカバーを作らず、SVGからの再生成もカバーを除外する。

`../update-note-covers.mjs`は採用済みremote版と現在の公開画像を検査する。`--commit`で実際に変更し、
`--keys`/`--limit`で範囲を絞れる。stats47アカウント・記事台帳の記事URL・公開前の内容を照合した後、
実際のエディタで観測した`POST /api/v1/image_upload/note_eyecatch`へ画像だけを送る。
`note_id`はv3詳細の数値`id`であり、`n...`形式のkeyではない。FormDataはnote_id/file/width/heightの4項目、
`X-Requested-With: XMLHttpRequest`が必要。note側のPNG減色を許容し、取得した配信画像も1280×670へ正規化して画素差を照合する。

履歴は`data/note/evidence/note-cover-refresh-<version>.json`。本文自体を保存せず、前後の保全項目hash・
旧新URL・制作画像SHA・変更時刻・配信検証結果を記録する。確定済みは再送しない。応答不明は停止して照合する。
仕上げに`../verify-cover-refresh.mjs [--keys <key>]`で共通画像台帳からカバー監査と前後照合を実行する。
改修は`cover-remediation`として記録し、KPI改善の実験成功とは区別する。


## 公開カバーの制作と差し替え

画像の正本は非公開R2、台帳は `data/note/cover-assets.json` (候補・採用・公開の参照) と記事ごとの
`data/note/cover-records/<key>.json` (制作内容と版の記録)、形の契約は同ディレクトリのJSON Schema。
公開済み記事もドラフトも記事keyで結び、タイトルや分類は記事台帳から読む。
管理画面の `/channel/note/covers` と `/content/image-library` は共通台帳を読む。特定PCのPNGや絶対パスに依存しない。

1. 記事台帳登録後は `generate-note-catalog.ts --apply` で制作IDも同期する。現在の公開画像は `note:assets archive --keys <key>` で保全する。
2. 上の「制作IDを使ったポップなカバー」に従い、本文根拠・コピー・題材を保存して最新版仕様をexportする。
3. Codex imagegenで文字込み生成し、原寸/320pxの目視確認を記録して `prepare-image` → `note:assets import`。元画像・完成版・入力のremote読み戻し検査を通す。
4. 管理画面で修正前後を比較し、正確な候補SHAに対して採用または修正を記録する。新しい候補に旧承認を引き継がない。
5. 既存記事は `node .claude/scripts/note/update-note-covers.mjs --keys <key>` でdry-runする。
   明示された差し替え時だけ `--commit` を付け、画像専用POSTと本文/価格/有料境界の保全・配信確認後に公開ポインタを更新する。
   どのOSでも`note-session.mjs`の専用Playwright profileで投稿先を照合し、未ログイン時は止まって`node packages/ops/src/measurement/refresh-session.mjs note`を出す。
   再開は同じ`--keys`を指定する。採用版からjournalを識別し、完了行は送信せず、応答不明のPOSTは検査するまで再送しない。
6. `node .claude/scripts/note/verify-cover-refresh.mjs --keys <key>` と `npm run note:assets:validate` で整合を確認する。

旧公開画像は `archive` / `archive-r2 --keys <key>` で履歴を保全する。旧manifestの再投入は拒否する。
新規記事も `materialize-cover.mjs` が現行仕様と採用版・保存された生成根拠を照合する。未回収の版は `missingVersions` に残す。
認証は既存S3環境変数または `wrangler login` のセッション。署名URLや認証情報を台帳に保存しない。

## 禁止事項

| NG | OK |
|---|---|
| docs/31 の原稿・画像を git に追加する | `note:article save` で R2 へ保存し、台帳にマニフェストを記録する |
| R2 の記事本文を `diff-push-r2`・`wrangler r2 object put`・独自スクリプトで直接書く | `note:article save` (衝突検査と旧版の退避を通る) |
| `note-published-urls.json` / `note-draft-index.json` を手編集する | 台帳を編集 → `generate-note-catalog.ts --apply` |
| 有料記事の本文を公開 R2 に置く | `body.store: "r2-private"` (Schema が強制) |
| マガジンキーを記事レコードに直書きで増やす | `magazines.json` に登録してから参照 |

## データ復元マニフェスト (data-provenance.json) — リライト系譜

note ランキング記事の**リライトを楽にする**ため、記事ごとに元データの系譜を残す
(blog の `source.json` の note 版)。**データ本体はコピーしない** — stats47 R2 の観測値 SSOT
(`app/ranking/<key>/values.json`) を指すマニフェストだけを R2 の記事ディレクトリに置く
(二重 SSOT を作らない / 完全DBレス準拠)。リライト時に「どの ranking の何年か」を辿って
チャート再生成・数値検算ができる。

- **新規記事**: `post-note-ranking` の Step 7.5 が作業コピーに `data-provenance.json` を生成し、`note:article save` で R2 へ保存する。
- **既存記事の backfill**: `node packages/ops/src/note/catalog/backfill-note-data-provenance.mjs [--limit N] [--slug a,b]`
  - 対象は記事台帳の stats47-note。記事のファイル一覧は台帳の `body.manifest` が指す private R2 のマニフェスト
    (`note-archive/manifests/<key>/<sha>.json`) から、`draft.md` は台帳の `body.store` のバケットから読む (R2 の認証が要る。`note:article checkout` と同じ)。
  - slug (`a-<key>`) + draft.md の `stats47.jp/ranking/<key>` リンク + values.json の rank1/47 値照合で
    rankingKey/年を**決定的に導出** (捏造しない)。
  - 分類: `confirmed` (rank1+47 一致) / `partial` (D 系など一部不一致・要目視) / `ambiguous` / `no-chart` / `no-r2` (本文を R2 に保存していない)。
  - **実測 (2026-07-15・旧 `manifest.json` を読んでいた版)**: stats47-note 187 件中 confirmed 8 / partial 4 / no-chart 16 / **no-r2 159**。
    no-r2 159 は `recovered-*` = note.com URL 回収スタブで **R2 記事本体が無く provenance を貼れない**。実 backfill 対象は R2 本体を持つ生成記事。
- **R2 反映**: backfill は R2 へ書かない。`confirmed`・`partial` の記事は作業コピー (`docs/31_note記事原稿/<key>/`) に保存済みの全ファイルを取り出し、
  `data-provenance.json` を足す。末尾に出る `npm run note:article -- save <key...>` で保存する (台帳のマニフェストが更新される。`diff-push-r2` で記事本文を直接書かない)。
  作業コピーに未保存の変更がある記事には置かず (`local-modified`)、保存済みと同じ内容なら作業コピーを作らない (`unchanged`)。
