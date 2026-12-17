---
paths:
  - "data/note/**"
  - "apps/admin/lib/server/note-covers.ts"
  - ".claude/scripts/note/**"
  - ".claude/skills/note/**"
  - ".claude/agents/note-manager.md"
---
# note 記事の画像・データ資産の置き場 (2026-09-29・2026-10-13 改訂)

統計画像内の文言は4媒体共通の[最小テキスト規約](chart-image-copy.md)に従う。

## 正本の保管と画像台帳 (2026-10-02 オーナー決定)

**画像をローカルだけで管理しない。** 生成・確認・アップロード時の一時ファイルは許容するが、
`.local/` や特定PCのディレクトリを画像・レビュー・manifestの唯一の保存先にしない。
「再生成できる」はレビューした版を保存しなくてよい理由にしない。

- noteカバーの生成候補・採用版・noteに登録した実体は、版ごとに非公開R2へ保存する。公開サイトが直接読む画像だけpublic R2へ配信する。制作IDで管理する新経路は生成AIの元画像も同じprivate R2へ保管する。旧経路のDrive原本を自動移動せず、同じ画像の正本を複数持たない。
- 画像台帳とJSON Schemaは **`data/note/`** に置き、gitで共有・レビューする。記事台帳 `data/note/articles.json` とは記事keyで結び、タイトル・分類を二重管理しない。監査の記録 (`data/note/evidence/`) を画像台帳の代用にしない。
- 台帳は画像の版ID、storage/providerと相対key、SHA-256、bytes、寸法、生成日時、生成元・テンプレート版、レビュー状態、候補版・採用版の参照、note公開URL・公開画像URL・最終確認日時・対応版を持つ。公開画像だけ観測でき、版を照合できない場合は対応版をnullとする。
- JSON Schemaで形・語彙・必須項目を検査し、専用validatorで記事key・版参照・承認状態・保存実体とSHAを検査する。ローカル絶対パス、署名付きURL、認証情報を台帳へ保存しない。
- 生成・レビュー・公開・監査・両管理画面は同じ台帳を参照する。版を上書きせず、採用版の切替を明示する。端末に画像がなくても共有ストレージから表示し、「未取得」「未生成」「未承認」「未公開」「確認が古い」を区別する。
- 保存実体とSHAを確認して台帳を切り替えるまで旧画像を削除しない。入力のSVG・コード・生成設定はgitで共有可。ローカルのPNGと作業用manifestは正本への保管確認後に一時ファイルとして扱う。

カバーの正本は `data/note/cover-assets.json`、形の契約は `cover-assets.schema.json`。
台帳は 2 つのデータセットに分けて保存する (2026-11-14。1 ファイルが 3.7MB になり、リポジトリの 1MB 上限を超えたため)。
正本は記事ごとに「どの版が候補・採用・公開か」の参照と公開の観測だけを持ち、制作内容 (`production`) と版の記録 (`revisions`) は
記事ごとの `data/note/cover-records/<articleKey>.json` (形の契約は `cover-records.schema.json`) に置く。
読み書きは `packages/ops/src/note/cover-assets.mjs` の `readCoverLedger` / `updateCoverLedger` だけが 2 つを結んで行い、
JSON を直接読んで制作内容や版を探さない。正本に行の無い記録ファイルと、正本に `production`・`revisions` を持つ旧形式は読み込みで止まる。
実体は `stats47-private:note/covers/<articleKey>/revisions/<sha256>.png` に不変保存する。
制作根拠のJSONも同じprivate R2の `note/covers/<articleKey>/inputs/<sha256>.json` に不変保存し、
台帳の `provenance.input` と `quality.evidenceSha256` を同じSHAで結ぶ。`verify` は画像と入力の両方を照合する。
入力には使った47県分の固定値・単位・対象年・出典URL/SHA・文字組み・配色・地理データ/renderer/fontのSHAを残す。
`cover-assets.mjs` の専用writerは保存後に読み戻したSHA/bytesを検査してから台帳を更新する。
記事集合・口座・公開URL・版参照・レビューを `npm run note:assets:validate` で検査し、
実体は `npm run note:assets -- verify` で検査する。別PCはgit台帳とR2認証だけで同じ版を表示できる。

- 既存の公開画像の保全・最新確認: `npm run note:assets -- archive [--keys key1,key2]`。
- 旧public R2保管画像の移行: `archive-r2 --keys key1,key2`。候補・採用・公開ポインタを変更しない。
- 公開本文・旧版の保全入力は `prepare --keys key1,key2 --output /tmp/<task>` で一時領域へ取得し、
  カバー生成は下記の制作ID経路（Codex imagegen）へ進む。旧 `generate-cover-refresh.ts` は実行を拒否する。
  元画像・完成版のremote保管と照合後に一時領域を削除する。日付だけの版上書きはしない。
  問い型など本文を制作入力に使わないカバーは `prepare --source ledger` で保存済み公開版を比較元にできる。
  公開URLと版IDの一致・remote SHAを確認し、公開サイトへの新規反映を意味する観測として扱わない。
- `import --manifest <path>` は最新版の文字込み制作仕様を持つ候補だけを受け付ける。旧manifestの再投入は拒否する。
  旧公開画像は `archive` / `archive-r2` で保全し、採用候補にはしない。回収できない旧版は `missingVersions` に残す。
- 縮小表示確認後に `review --keys <key> --revision <sha> --status pass|needs-revision --reason <理由>`。
  採用は現在の候補の正確なSHAに対してだけ行う。新しい候補に古い承認を引き継がない。
- `update-note-covers.mjs [--keys ...] [--commit]` は台帳の採用済みremote版だけを読み、
  画像専用更新と本文/価格/境界の保全・配信検証後に公開ポインタを更新する。
  新規公開はこの更新を通らないので、公開後の `note:assets archive --keys <key>` が公開画像を保全し、採用版との画素照合に通れば公開ポインタを採用版へ結ぶ。
  減色で照合に落ちた記事は原寸で目視し、同じ画像なら出力された `--reviewed-match <key>:<token>` を足して再実行する (`--keys` にも同じキーが要る)。
  token は採用版の SHA・配信版の SHA・公開 URL の組から作るので、どれかが変われば無効になる。確認は台帳の `published.visualReview` に残り、3 つが同じ間は再指定が要らない。
  `verify-cover-refresh.mjs [--keys ...]` も台帳起点で検査する。管理画面からの保存は以下の制作内容・目視確認だけ。
- `/channel/note/covers` と `/channel/image-library` は同じ台帳を読む。非公開画像はlocalhostのGET proxyでSHAを照合して表示し、
  ローカル画像キャッシュを永続化しない。取得失敗・旧版未回収・未判定・未反映・観測の鮮度を表示する。
- Wrangler OAuthの期限切れは、既存sessionを非対話で更新し、同時画像取得は1回の更新を共有する。
  更新後の認証を読み直し、子プロセスもTLSを検証する。失効などで更新不能なら接続案内を表示して停止する。
- 週次監査は完全取得した観測だけを台帳へ反映し、developへ限定commitする。失敗・不明で直前の画像を消さない。
- 汎用 `generate-ogp-images.ts --type note-covers` は書込開始前に停止する。既存のSVG/Remotion等は制作入力用の旧rendererであり、
  保存・採用・公開の正典ではない。本文チャートの再生成契約は以下に残す。

### カテゴリ方針と制作ID (2026-10-14 オーナー指示)

新しいカバー制作は `data/note/cover-policies.json` + Schema がカテゴリ方針の正本。
既存8分類に `NCP-001`〜`NCP-008` を割り当て、方針を変えるときは同じIDの版を追加する。
記事単位の `NCI-00001` 形式の制作ID・コピー・題材・根拠は画像台帳の `production` に持つ。
既存IDを並べ替えで振り直さない。新記事は `generate-note-catalog.ts --apply` が制作IDも同期する。単独同期は `note:cover-production seed`。
分類不能・制作ID欠落・カテゴリと方針の不一致・最新版方針がimagegen以外なら検査を失敗させる。

- 管理画面でカテゴリ方針を確認 → 記事の制作内容を保存 → 制作仕様をダウンロード → Codex imagegenで文字込み生成 → 候補登録 → 原寸/320pxで比較 → 採用/修正 → 次の記事。
- `PATCH /api/note-covers/:key/production` は同一origin・localhost・JSON限定。専用writerを通し、古い画面からの保存を拒否する。noteの公開操作は含まない。
- 方針の全文・版、記事key、コピー、題材、根拠、renderer版を制作仕様のSHAへ固定する。画像の登録・採用・公開で現在の仕様と照合する。入力変更後は旧候補を採用できない。
- 元画像PNG・完成PNGはprivate R2の `note/covers/<key>/revisions/<sha>.png`、制作仕様・実際の生成指示・元画像参照・確認結果は `inputs/<sha>.json` に保存する。読み戻し確認後に台帳へ登録し、`verify` は元画像も照合する。
- **全件一括差し替えはせず、管理画面で確認して順次移行する。** 未移行の既存画像を維持し、制作状況で進捗を追う。旧rendererは履歴参照だけに残し、未移行記事も新たに作る場合は同じ文字込み経路を使う。
- 2026-10-14オーナー採択: 新規カバーは方針v2の `imagegen-complete` で日本語込みの一括生成を使う。保存した掲載文言と実画像を原寸・幅320pxで照合し、誤字・追加文言・文字切れ・重なりを目視確認する。`note-imagegen-cover-v1` の検証方法は `visual` と記録し、Satoriの機械的文字境界検査と混同しない。旧v1の背景＋組版画像・方針・公開版は保持する。正確なデータ図・地図・配色見本は生成AIで創作しない。手順の正典は [catalog/README.md](../scripts/note/catalog/README.md)「制作IDを使ったポップなカバー」。

### 全記事の生成・採用・公開ゲート（2026-10-14）

- **Claudeはカバーを作画しない。生成担当はCodex built-in imagegen。** Claudeは本文確認・入力準備・Codex MCPへの受け渡し・専用CLIでの保存を担う。SVG/HTML/Canvas/Python/Remotion/Satoriによる代作や他モデルへの暗黙切替は禁止。Codexが使えない場合は生成待ちにする。実行手順は `/image-prompt --use-case note-header` と `codex-mcp.md`。
- 制作内容が未入力の旧記事も例外にしない。import・管理画面採用・CLI review・既存記事更新・新規公開の `materialize-cover.mjs` で、文字込みrenderer、現行方針、記事/制作ID、生成仕様SHA、正確な候補版を照合する。
- private R2から元画像・入力・完成版を読み戻す。入力は実際のprompt、imagegenの使用記録、原寸/320pxの目視確認、読み取った全文を含む。画像SHA・寸法・保存文言との一致・採用状態を機械で検査し、日本語の正しさや可読性を機械が保証したとは扱わない。
- `note:cover-production validate` は全記事と全カテゴリを検査する。pre-commit、PRの `note:assets:validate`、既存週次note監査へ接続する。新記事登録・旧生成経路の拒否・仕様変更後の承認無効化は回帰テストで守る。
- 本文画像の再生成はカバーへ触れない。ランキングは本文3枚のみ、SVG→PNG復元もcover/header/eyecatchを除外する。

2026-10-15採択: 最新方針の `visualRules` が分類別構図・人物禁止・補足の可読性・必須目視項目を固定する。
県別家計は検証済みの県主域輪郭を参照し、対象都市・年・二人以上の世帯を入力と掲載文言の両方で要求する。
輪郭は最大ポリゴンの地域識別用（遠隔離島省略）であり、県全域の観測図として扱わない。地図参照PNGもprivate R2へ保管・SHA照合する。
最新版の確認項目が欠ける画像・別県の参照・古い仕様はprepare/import/採用/公開で停止する。画像内の県形・日本語・文字サイズの意味確認は原寸/320pxの目視で行う。
最大10件の `export-batch` は同じ対象集合の未完了分だけを出し、生成失敗・修正依頼を再開できる。入力や仕様を変えたバッチへ黙って混ぜない。

### 問い型ランキングの旧カバー（履歴の説明・新規生成禁止）

既存の `question-ranking-note-cover-v1` の保存済み画像を説明する。現在の新規・差し替えには使用しない。
淡い背景・大きな問い・答え・対象年・薄い日本地図を配置し、カバーに凡例・単位・数値範囲を載せない。
地図はD3 `interpolateYlOrRd` と連続線形スケールで実際の値を塗り分け、本文チャートの順位配色とは区別する。
長い主題は資格条件や助詞を失わず2行にし、同率1位は全て表示する。
既存 `chart-data.json` は全47県・年・値を照合して使用する。単位欠落は一致を確認した元データから補う。
固定コピーが無い回収記事もカタログの `stats47Targets` から対象ランキングと記事の年を明示解決し、
private R2の制作入力に固定する。最新年への自動切替・公開原稿一式の無断上書きは行わない。
文字検査はSatoriの `textContent` を読む。空の検査結果をPASSにせず、境界・重なりを検査してから登録する。

### 分類別の旧カバー (2026-10-11・履歴の説明・新規生成禁止)

旧 `generate-cover-refresh.ts` の `categoryCover` は分類ごとに描いていた。現在は実行入口で停止する。文言と図の対応は git TS
(`catalog/cover-designs.ts`・`catalog/ranking-story-cover-copy.ts`) が正本で、部品は `lib/cover-visuals.ts`。

- ranking-story・intro: 記事の題名 (一部は無料本文) にある順位・値・格差だけを大きく出す。地図は値を持たない背景。
- practitioner: シリーズ (vertical) ごとの名前・話数・色で見分ける暗色の型。
- explainer: 記事が公開R2に載せている図を1枚入れる。dataset-geo: 記事のGeo集計 (`app/geo/<slug>/item.json`) か公開ランキングの47県値で塗った県別地図。
- palette: 章が扱うD3配色を `d3-scale-chromatic` から描いた色見本。
- 書き出しは自前で256色に減色したPNGを既定にする。noteは受け取ったPNGを256色に変換し、暗い地に半透明を重ねたRGBA画像では
  色が反転した (平均画素差17.6/255)。自前の減色は元画像との差0.005。
- これとは別に、noteは保存時にまれに画像の下部へ色付きの帯を入れる (2026-10-11 実測: 減色版66件中2件・フルカラー版17件中1件)。
  形式によらないので、公開後検証で落ちた記事は下の手順で別版を上げ直す (上げ直した版はすべて合格)。
- 登録前に `--local-review` で描画だけ行い縮小表示で全件を見る。描画は決定的なので、登録後のSHAが確認版と一致することを再描画で確かめてからレビューを付ける。
- `update-note-covers.mjs` はどの OS でも note の専用プロファイル (`note-session.mjs` の `launchContext`) で動く。
  未ログインなら何も送らずに止まり、`node packages/ops/src/measurement/refresh-session.mjs note` を出す (`launch-note-cdp.mjs` を起動中は二重に開けないので先に閉じる)。
- 公開後の検証で画像差が出た操作は再実行しない。公開画像を点検し、新しい版を作ったうえで作業記録の操作を
  `status: superseded` + `supersededBy` + `inspection` で閉じる (点検記録の無い superseded は閉じたことにならない)。
  上げ直しは、もう一方の形式 (`NOTE_COVER_PNG=truecolor` で透過なしフルカラー、無指定で減色) で別版を作り、
  確認済み版との平均画素差 (0.5/255 以下) を測ってからレビューし、`archive` で公開ポインタを合わせて反映する。

## 記事の本文と画像の置き場 (2026-10-13 オーナー決定)

記事の本文・画像・データ (draft.md・SVG・PNG・chart-data.json・render-spec.json など記事ディレクトリの全ファイル) の
**正本は R2 だけ**に置く。無料記事は公開 R2、有料記事は private R2 の `note/<vertical>/<slug>/`。
所在とファイル一覧のマニフェストの SHA は記事台帳 `data/note/articles.json` が持つ。
`docs/31_note記事原稿/` は git に何も置かない作業場で、`npm run note:article -- checkout <key>` で取り出し、`save <key>` で戻す。
置き場と手順の正典は [catalog/README.md](../scripts/note/catalog/README.md)。

それまでの「原稿と SVG は git、派生 PNG は gitignore、公開時点の版は CI が R2 へ」という 3 層は廃止した。
git に置くと有料記事の行き場が無く (公開 R2 に置けない)、docs/31 に 123 本・861 ファイルが溜まり、R2 と git のどちらが新しいかが
記事ごとに食い違っていた (2026-10-13 の移行時の実測: 54 本で内容が異なり、うち 1 本は R2 の方が新しかった)。

## 契約

1. **docs/31 に追跡ファイルを置かない。** 作業コピーは `.gitignore` 済み。保存は `note:article save` だけで、R2 へ読み戻して SHA を照合し、
   台帳のマニフェストを更新してから作業コピーを消す。旧版は private R2 の `note-archive/` に残る (git の履歴の代わり)。
2. **派生 PNG は作業コピーで作り直してよいが、保存すると R2 の正本になる。** SVG から作る PNG の復元は
   `npm run note:images:regen -- --slug <記事ディレクトリ名>` (変換は `packages/ops/src/media/svg-to-png.cjs` に一本化)。
   公開 (`/publish-note`) の前に PNG が無ければ復元してから使う。SVG は手作りの図版 (koumuin シリーズの 268 枚など) を含む正本で、
   PNG と一緒に R2 に置く。
3. **ランキング記事は `chart-data.json` と `data-provenance.json` だけでデータを復元できる。**
   `chart-data.json` は 47 行 (rank 1..47 の連番・area_code 47 種・数値 value)、`copy.{canonicalTitle,readerLabel,hook}`、
   `summary.{mean,stddev,topBottomRatio}`、**`unit`** (画像の再描画に必要。単位なしは空文字を明示) を持つ。
   `data-provenance.json` は `source` が R2 の `app/stats/<key>/values.json` を指し、`restore` を持つ。
   観測値の本体は R2 が SSOT で、ここはその記事が使った値の**固定コピー** (R2 の値が後で更新されても、公開時の数値を辿れる)。
   `note:article save` が保存前に検査して警告を出す (旧記事の不備で保存を止めない)。
4. **画像の作り方を変えたら、既存記事も移行対象にする。** カバーは上の制作IDで進捗を管理し、目視確認して順次移行する。本文図版の是正は記事単位で行う。
5. **「R2 に本文がある」は台帳の申告でなく実在で確かめる。** 台帳の `body.manifest` は保存して読み戻せたときだけ書かれる。
   週次の `--verify-r2` が公開 R2 の配信を、`note:article verify` が private を含む全ファイルを照合する。
   (2026-09-29 に、カタログの `r2Body` 既定が `true` で、登録しただけで「保存済み」になっていた a-* 14 本が R2 に無かった。)
6. **旧背景の参照を保全する。** 旧 `render-spec.json` のbackground・Drive/R2原本・SHAは履歴として保持する。新しいカバーの正本は上記private R2と画像台帳で、旧背景＋文字合成へ戻さない。
7. **本文画像とカバーの生成口を分ける。** ランキング本文3枚は `render-ranking-images.mjs` が作り、`ensure-note-images.mjs` が不足を検査する。カバーはCodex imagegenの採用済み版を `materialize-cover.mjs` で復元する。欠落時に本文レンダラーでカバーを代作しない。
8. **決定的であることを保つ。** 同じ入力と同じフォントから `render-ranking-images.mjs` は同じ画像を作る。
   テンプレートに時刻・乱数・外部取得を入れない。入れるなら入力として spec に固定する。

## 機械検査 (`npm run note:images:audit`)

| コード | 意味 |
|---|---|
| `DOCS31_TRACKED` | docs/31 に git の追跡ファイルがある (契約 1) |
| `RANKING_CHART_DATA_INVALID` / `RANKING_PROVENANCE_INVALID` | 契約 3 の欠落 (`note:article save` が保存前に警告) |
| `RENDER_SPEC_INVALID` | `render-spec.json` が無い・`chart-data.json` の SHA やテンプレート版が現行と不一致 (画像を作り直していない) |
| `NOTE_BACKGROUND_MISSING` | `render-spec.json` の背景が R2 に無い (`--verify-r2`・週次。作り直せない入力が失われている) |
| `NOTE_R2_BODY_MISSING` | 台帳が保存済みとする公開本文が R2 に無い / 公開済みなのに未保存 (`--verify-r2`・週次。通信失敗は 0 件扱いにせず exit 2) |

配線: pre-commit (`apps/web/scripts/pre-commit-checks.sh`)・PR (`pr-quality-check.yml`)・`.claude/config/quality-gates.json` の
`note-image-assets`・週次 (週次レビューの `npm run weekly:audits` の note-circulation。結果は `${TMPDIR}/note-image-assets.json`)。
`/weekly-review` は `npm run -s note:images:audit -- --json` の `summary` を読む。

## ランキング記事の本文画像 3 枚 (地図 / 棒 / 地方別の箱ひげ)

2026-11-05 オーナー決定で、サイトと同じ共通の型の画像 (4:5・1080×1350) へ移した。`node .claude/scripts/note/render-ranking-images.mjs <rankingKey>` が `chart-data.json` だけから本文 3 枚を作り、`render-spec.json` を書く (`--all` 全記事 / `--stale` 古い記事だけ / `--check` 検査のみ)。R2 や `.local` のデータは読まない。

- 公開済み記事の差し替えは `update-note-body-figures.mjs`。`--key` 1 記事・`--keys k1,k2` 順に複数・`--plan <json>` は `{articles:[{key,replacements:[{oldSrc,file}]}]}` で oldSrc (query 除く) と一致する画像だけを差し替える (一致が 1 件でなければ停止、他の画像は不変)。既定は dry-run で、`--commit` のたびに旧→新 URL を `data/note/figure-updates/<key>.json` (`note.figure-updates`) へ追記する。
- 描画は `build-ranking-type-images.ts`。地図は `renderTileMapChart`、棒は `renderRankingBarsChart`、箱ひげは `renderRegionalBoxplotChart` (`apps/admin/lib/template-regional-boxplot.ts`) で、本文の地域中央値に合わせて地方ごとに箱を並べる。色と単位は指標定義から決める。発行元の表記は入れない。
- ファイル名は `draft.md` と `publish-note` が参照するので変えていない。名前の寸法 (`1080x1080` など) は旧版のままで、中身は 1080×1350 である。
- `chart-data.json` の順位は同値にも通し番号を振っている。型の入力は値から順位を計算し直し、同値は同順位になる。本文の順位とずれる記事は更新のときに確かめる。
- 47 県がそろわない指標は型にできず、生成が止まる。
- PNG にする librsvg は「°C」の 2 文字を離して描くので、`rasterSafeSvg` が 1 文字の「℃」へ置き換える。
- **見た目を変えたら** `packages/ops/src/note/lib/note-render-spec.mjs` の `NOTE_RENDER_TEMPLATE_VERSION` を上げ、`render-ranking-images.mjs --stale` で全記事を作り直す。上げ忘れても、古い spec は `RENDER_SPEC_INVALID` で止まる。
- 公開済みの無料記事の 3 枚は `update-note-body-figures.mjs --key <key>` が差し替える (既定は dry-run・`--commit` で更新)。エディタの画像挿入を使わず、公開版の本文 HTML の `<img>` だけを置き換えて公開 PUT に差し込むので、文章・カード・タグ・カバーは変わらない。有料記事は止める。更新後は `note:article save` で正本の画像も入れ替える。
- カバーは Remotion の制作入力のままで、画像の保存・採用の正典は共通画像台帳。公開済み記事のカバー一括差し替えは `NOTE-COVER-ROLLOUT-20260928` が持つ。

## 本文の図の台帳 (2026-11-05)

`data/note/body-figures.json` (Schema: `body-figures.schema.json`) は公開済み記事の本文の図・指標・年と、今の R2 の値との照合結果を持つ生成物で、手で書かない。`npm run note:figures` が作り、有料本文は非公開 R2 にあるので S3 認証のある CI (`note-figure-ledger-weekly.yml`) で毎週作り直す。認証の無い手元では `--public-only` で無料記事だけ試せる (台帳は書かない)。

- 指標と年は `data-provenance.json`・`chart-data.json` から読む。回収した旧記事には無いので、指標は記事台帳の `stats47Targets` (1 指標を指すときだけ)、年は題名、図の種類は直前の見出しから読む。
- `valueCheck`: `match` 固定コピーが今の値と一致 / `body-match` 本文の順位・値が一致 / `changed` 固定コピーと今の値が違う / `body-differs` 本文の順位・値が今の値と合わない / `no-year` 年を読めない / `year-gone` その年の値が R2 に無い / `unmapped` データの図があるのに指標に結べない / `no-data-figure` 統計の図が無い / `product-sample` 商品の記事で全画像が型に結ばれている / `product-untyped` 商品の記事に型の無い画像がある (記事の `figure-specs.json` で型の台帳の型に結ぶ。上限は `maxUntypedProductArticles`) / `body-unread` 本文を読めない。本文が R2 に無い無料記事は note.com の公開 API から読み、画像は URL で持つ。同値の県の通し番号と、同じ文の別の県を拾う逆引きの不一致は数えない。
- 照合で見つかった本当の誤りは、無料記事なら `update-note-body-text.mjs --key <key> --from <誤った文> --to <正しい文>` で文だけを直す (既定は dry-run・`--commit` で更新。文が本文に 1 回だけあるときだけ置き換え、題名・画像・タグは変えない。有料記事は止める)。題名まで誤っている記事はこの道具では直らない。
- 照合の誤検知は本文を読んで確かめ、検査の文言のまま理由つきで `data/note/body-figure-reviews.json` に足す。本文が変わって別の文言が出ればまた挙がる。直すべき記事の上限は `.claude/config/note-figure-baseline.json` (縮小専用) で、週次の note-circulation が `--check` で見る。
- 有料本文の文章と値を台帳へ書かない。`bodyIssueSample` は無料・有料を問わず順位の照合結果の短文だけを持つ。

## 本文画像の改善台帳

本文画像の使用先・元データ・旧新比較・スマホ確認は `/channel/image-library` で管理する。手順・R2候補保存・入力復元・失効条件は `apps/admin/README.md`「記事・画像の改善管理」。統計図は保存した数値・年・単位を使う決定的rendererで生成し、カバーの画像生成経路とは分ける。
