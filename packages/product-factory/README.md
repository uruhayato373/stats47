# @stats47/product-factory

stats47 の地図・チャート・公的統計から、note で売る Office・データ商品（データパック）と Kindle 向け EPUB を
決定的に生成・検証するワークスペース。note と Kindle は互いの台帳を読まずに回る（ココナラは 2026-10-19 撤退、2026-11-08 に経路を削除）。

- 恒久仕様: データパックと note は `.claude/rules/data-pack-standards.md`、Kindle は `.claude/rules/kindle-publishing-standards.md`
- 商品カタログ SSOT: 台帳 `products.packs`（P-01〜P-14 の14テーマパック）
- 旧商品案の由来: Git履歴上の旧 A-01〜L-07。現行の由来情報は台帳 `products.packs` の `sourceIds`
- 残タスク: `.claude/todo/backlog.md`

商品定義は `data/products/` のJSON台帳、テンプレート・生成コードは git TS、観測値は既存 R2 が SSOT。生成した Office、
PDF、画像、EPUB は `.local/` 配下の派生物であり、git や公開 R2 へ保存しない。

## 現在の実装

- 旧 A-01〜L-07 の174商品は、2026-07-23に14テーマパックへ縮約済み。旧IDは各パックの
  `sourceIds` に由来情報として残す。
- `src/build/` と `src/generators/` に PPTX / XLSX / CSV / SVG / PNG / PDF / 販売文 /
  manifest / readiness の生成器を実装済み。
- 設計statusは `packs.ts`、外部公開実績は note が `data/note/articles.json`、Kindle が `data/products/kdp/listings.json`。
  生成・公開・販売品質を同じstatusで代用しない。横断一覧は `products:report` で再生成する。
- PowerPoint / Excel の構造検証と自動テストは実装済み。Windows/Mac Office実機での表示、
  再着色、再計算は人間が `READINESS.md` に沿って確認する。
- noteチャネルは現行14パックから計画を導出し、型検査・テスト対象。販売準備は `revision` を使い、
  納品版台帳 `data/products/note-pack-deliveries.json` の `_delivery` 固定SHAから別版を作る。旧v1直参照のgenerate/promoteは使わない。
- Kindleチャネルは `src/channels/kindle/` に同居する。EPUB生成とKDPフォーム操作を分離し、
  ログイン、税務・銀行情報、実公開は人間工程とする。

### データ集の「比較表 + 時系列 + 塗り分け地図」(`generate --bundle`)

`DATA-PACK-BUNDLE-01` (2026-11-22)。`buildDatabook` の `bundle` を指定すると、比較表 (`product.xlsx`・`data.csv`) に加えて
`timeseries/` (R2 `app/stats/<key>/values.json` の全年。縦持ち CSV と、指標ごとに年を列にした Excel)・
`maps/pptx/` (県ごとに色を変えられる塗り分け地図。1 指標 1 スライド)・`maps/svg/` (指標ごと)・`README.md` を書く。
分野 (e-Stat 17 分類) ごと・50 指標ごとの「パート」(`<NN>-<分野>[-<n>]`) で全ファイルを分けるので、ZIP をパートごとに分けられる。
実装は `src/data/time-series.ts` (取り込みと注記)・`src/build/pack-bundle.ts` (分割と書き出し)・`src/generators/{timeseries-*,map-pptx}.ts`。
時系列と比較表の基準年の値が食い違えば、版のディレクトリを作る前に止まる。ZIP にしたときの大きさを READINESS.md に書き、note の添付の上限 (50MiB) と比べる。

**地図の境界**は e-Stat「令和 2 年国勢調査 町丁・字等別境界データ」を都道府県で結合したもの (国土数値情報 N03 系の
`apps/remotion/public/prefecture.topojson` は売る地図に使わない。2026-11-22 オーナー決定)。git 管理外の派生物
`.local/data-packs/_boundary/prefecture-r2census-2020.geojson` を `loadPrefectureGeometry` が読み、無ければ作り方を案内して止まる。

```bash
# 境界を作る (e-Stat から都道府県ごとの shapefile を取得 → 結合 → 検査 → 書き出し。mapshaper が要る)
npx tsx packages/product-factory/scripts/build-prefecture-boundary.mts [--source-dir <取得済みの shapefile の場所>]
```

検査 (1 つでも外れたら書き出さない): 47 件・県コード 01〜47・面積 (元の面積との差 1% 以内)・
人口 (形の人口 + 水面調査区の人口 = R2 の国勢調査 2020 総人口 `total-population` と全県で一致)・重なり (各県の面積の合計と和集合)。
結果は `.meta.json` に残る。CI には境界が無いので、本物の境界を読むテストは skip になり、生成物の構造のテストは `tests/helpers/synthetic-geometry.ts` を使う。

### e-Stat × Claude Code キット (`kits/estat-claude-code/`)

`KNOWHOW-PRODUCT-PILOT-01` の試作 (2026-12-04)。note の有料記事に ZIP で添付して配る設定フォルダの原本。`kit-rules.md` (数字を作らせない・出典必須・速報値の扱い)、
`skills/` の手順書 3 本、`settings.json`、`tools/` の Node 標準だけで動くスクリプト (探す・構造を見る・取って CSV・並べ替え) を持ち、stats47 の部品を読まない。
リポジトリの中で Claude Code の設定として読まれないよう小文字の名前で置き、配布用の名前 (`CLAUDE.md`・`.claude/skills/<名前>/SKILL.md`・`.claude/settings.json`) には組み立て時に置き換える。
appId は買った人が `.env` に書く。

```bash
# .local/note-products/estat-claude-code-kit/<version>/ にフォルダと ZIP を作る (.env と output/ の取得物が入っていたら止まる)
node packages/product-factory/scripts/build-estat-kit.mjs --version v1
```

## CLI

```bash
# データパック
npm run products:catalog  --workspace=@stats47/product-factory -- --check
npm run products:validate --workspace=@stats47/product-factory -- --id P-01
npm run products:generate --workspace=@stats47/product-factory -- --id P-01 --version <NEW_VERSION> [--bundle]
npm run products:report   --workspace=@stats47/product-factory -- --kindle-version <VERSION> --note-revision <REVISION>

# Kindle
npm run products:kindle:plan     --workspace=@stats47/product-factory
npm run products:kindle:validate --workspace=@stats47/product-factory
npm run products:kindle:generate --workspace=@stats47/product-factory -- --id <BOOK_ID> --version <NEW_VERSION>
npm run products:kindle:verify-epub --workspace=@stats47/product-factory -- --version <VERSION>
npm run products:kindle:kdp-listings --workspace=@stats47/product-factory -- --version <VERSION>

# note販売準備（新規revisionのみ。既存原稿・公開台帳は上書きしない）
npx tsx packages/product-factory/src/channels/note/cli.ts revision --revision <NEW_REVISION> --all
npx tsx packages/product-factory/src/channels/note/cli.ts revision --revision <REVISION> --all --validate

# 販売実績 (証拠ファイルのsha256付き。未記録と0件を分離)
npm run products:sales --workspace=@stats47/product-factory -- validate
npm run products:sales --workspace=@stats47/product-factory -- summary
npm run products:sales --workspace=@stats47/product-factory -- record \
  --channel kdp --product-id K-S1-01 \
  --period-start 2026-09-01 --period-end 2026-09-30 \
  --orders 0 --units 0 --net-yen 0 --refunds 0 --kenp 0 \
  --evidence .local/product-sales-evidence/kdp-2026-09.csv

販売明細の原本は個人・取引情報を含み得るため、git対象外の
`.local/product-sales-evidence/` にだけ置く。台帳には相対パスとsha256を記録し、
未計測と実測0件を区別する。

# 共通検証
npm run type-check --workspace=@stats47/product-factory
npm run test:run   --workspace=@stats47/product-factory
```

全商品生成には明示的な `--all` が必要。note/KDPへの実公開は生成CLIの責務ではなく、
専用の公開フローとオーナー承認を必須とする。

## 技術上の制約

### 横断販売カタログ

`src/build/sales-catalog.ts` は既存の商品・書籍・Geo企画TSと出品証跡を結合する読み取り専用の派生器。
`products:report` は `data/products/catalog-status.json` と
`.local/product-portfolio/catalog.{html,csv}` を生成する。HTMLは商品ID・販売先・残工程で検索できる。
商品IDを販売先ごとに増殖させず、無料サンプル・未制作企画も区別する。
既定の改訂候補は`CURRENT_SALES_REVISIONS`（git TS）で固定する。ディレクトリ名順で実験版を採用したり、通常の再集計でnote原稿が旧版へ戻ったりしない。明示フラグによる別版の監査は可能だが、公開記録は変更しない。

納品版はmanifestと全ファイルのSHA/容量を検査。Kindleは指定版のmetadataで欠落・内部比率・本文量を判定し、
意味レビュー・Previewer・暗号化保全・公開承認を別ゲートにする。公開statusには元の確認日を保持し、
レポート生成日を公開確認日にしない。生成・ハッシュ一致・カタログvalidator PASSだけでは販売準備完了にならない。
Kindle改訂版は全予定指標を処理し、旧24件打切りを使わない。書き下ろし30%は内部編集品質基準であり、
Amazonの許諾・審査合格を保証する閾値ではない。旧公開版と新しい改訂候補を削除・上書きしない。

Kindleの`metadata.authoredSha256`は書誌・章定義・fresh原稿・入稿専用校訂を固定し、変更後に旧EPUBを現行版と表示しない。
台帳`products.kindle-editorial-corrections`は原文完全一致の校訂だけを入稿版へ適用し、原文が変われば生成を停止する。
ブログ本文の旧「データ出典」節は同じ台帳の`sourceSections`に書籍版として写してあり、ブログ本文から節が消えても生成時に本文へ戻してから校訂を当てる。節も出典カードも無い章は`app/blog/all.json`の`sources`から章末の「データ出典」を作る。
公開ブログ自体は変更しない。部分校訂済みでも、図・他段落を含む章全体の独立レビューは省略しない。
ランキング章は未レビューのサイトAI解説を転載せず、観測値からの決定的集計・同順位処理・全県の数値表を採用する。
数値の範囲検査だけでは分母の誤解や無根拠の因果説明を保証できないためであり、書き下ろし章の意味レビューとは別に扱う。
元のサイト解説・旧版EPUBは保持する。除外で本文量が基準を下回った巻は未達のまま記録し、閾値を下げたり定型文で水増ししたりしない。
書き下ろし比率や制作方針を記録する`newContentNote`は内部メタデータであり、EPUBの扉へ表示しない。
単発・バッチの入稿は`kdp-release-gate.mjs`が保全版一致とカタログ共通の本文検査を実行する。
`verify-publishable --content-only`は本文の検査専用で、保全やオーナー承認の代わりにはならない。
独立レビューは同じ版の`review.json`（schemaVersion=1、bookId/version/epubSha256/authoredSha256、
verdict、scope=all-chapters、reviewer、authorIds、reviewedAt、chapters、unresolvedFindings）を読む。
実EPUBの全本文から仕様検証時に抽出したfileName/sha256を正とし、metadata.reviewChaptersとreview.jsonの両方が一致することを求める。
reviewer/authorIdsは正規化済みIDのみ。git TSの`revisionEditorIds`にある当該版の編集参加者をreceipt側で省略できず、別reviewerによるPASSかつ未解決0でのみ通す。
これは公開承認の代用ではない。KDP書誌出力は`.local/kindle-listing-revisions/<version>.json`の準備提案のみで、
旧`--apply`による公開台帳一括上書きを拒否する。出品台帳の切替は実機確認・保全・承認後の別工程。

暗号化保全は`kindle:archive --push --id <ID> --version <VERSION>`、検証済み記録は
`--audit --id <ID> --version <VERSION> --deep --record`。push成功だけでは検証済みにしない。
過去revisionの版を保持し、`--restore --id <ID> --version <VERSION>`で別版も復元できる。
KDPの単発・バッチは共有flowで送信版と保全済み必須5ファイルのSHA/容量を照合する。
画面の既存「アップロード済み」だけを現行版の証拠にしない。同じセッションで検証済みEPUB/表紙の固定bytesを送信し、処理完了と最終read-backを確認する。公開直前に版とSHAを再照合し、送信証拠がなければ再投入する。これはPreviewer・本人による申告/公開承認を代替しない。

無料P-13は総人口2024のPDF・PNG・CSV見本（Office非同梱）。生成時の固定先は
`data/products/free-sample-delivery.json`に記録し、有料パックの納品版台帳へ混ぜない。
note無料原稿はこのpinだけを参照し、有料パックの添付を露出しない。
Noto JPのPDFはフォント全体を埋め込む。subsetでは文字抽出が成功しても描画文字が欠けるため、
`tests/free-sample.test.ts`で埋め込みバイトを検査し、生成後にはページ画像も確認する。

### 定型パックの納品物照合

note で売る納品版は `data/products/note-pack-deliveries.json` の `_delivery`（成果物ディレクトリと manifest SHA）で固定し、
`packages/ops/src/products/lib/pack-evidence.mjs` が manifest SHA・CSVの47地域・出典行数・PowerPoint抜粋数と照合する。
数値・欠損・年・単位は固定し、公式メタデータ由来の指標名を `verified-product-labels.ts` に固定する。
`product-indicator-label.ts` はソースの表ID・分類コードが変わったら再照合を要求する。
短いサイト用titleをそのまま納品物の定義として使わない。基準年固定版を「最新」と宣伝しない。
公開済み note 記事の本文と添付の正本は private R2（`note:article save/verify`）で、ローカルの生成物は 30 日で消える。
納品先の選択は `_delivery` を正とし、旧版を送らない。

- PPTX: `pptxgenjs` の `custGeom` で県別に再着色できる地図とネイティブチャートを生成する。
- XLSX: `exceljs` で値変更後に再計算する数式を生成する。ネイティブチャート生成は保証しない。
- CSV: 日本語Excel向けにUTF-8 BOMを付ける。
- PDF: `pdf-lib` と日本語フォントを使う。
- 地図の結合キーは都道府県コードとし、名称文字列をキーにしない。
- 欠損・秘匿・非該当を0として扱わない。
- 全成果物に出典、基準年、単位、利用条件、免責を含める。
