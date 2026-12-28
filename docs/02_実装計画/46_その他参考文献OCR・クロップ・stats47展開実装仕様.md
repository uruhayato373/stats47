---
title: その他参考文献OCR・クロップ・stats47展開実装仕様
type: implementation-spec
date: 2026-08-29
updated: 2026-12-20
status: active
related_backlog: AREA-FOLKTALES-03
owner: open-data-curator
tags: [evidence, provenance, ocr, crop, source-vault, content-pipeline]
---

# その他参考文献OCR・クロップ・stats47展開実装仕様

## 0. 位置づけ

本書は、日本国勢図会以外でprivate Google Driveへ保全済みの資料 (2026-09-10 時点で 11 資料) を、検証付きで一時復元し、文字抽出、
OCR、ページ画像化、内部照合用クロップを行った後、既存のstats47 SSOTへ安全に展開するための資料別契約である。
保存、復元、権利、一次資料への昇格条件は`.claude/rules/reference-source-standards.md`を正典とし、進捗は
`.claude/todo/backlog.md`で管理する。分析企画の展開先ごとの振り分けは`REFERENCE-EXPANSION-{NOTE,BLOG,SNS,SITE}-01` (記録は`data/source-inventory/expansion.json`)、テーマ・ブログの下書きは`REFERENCE-EXPANSION-BLOG-01`（2026-10-26 に旧`REFERENCE-CONTENT-DRAFTS-01`を統合）（旧`REFERENCE-SOURCE-EXPANSION-01`・`KAKEI-MARKETING-CONTENT-01`は 2026-09 に完了記録なしで backlog から消えていた）。

この契約は原本画像やOCRを公開してよいという許可ではない。クロップは内部照合専用で、公開物は一次資料から
再取得した事実・数値とstats47独自の文章・図表だけで構成する。Drive 版 folder の file 差し替え、remote R2 write、
git push、PR、deploy、SNS・note公開は別途オーナー承認を要する。

## 1. 資料別の入力・owner・用途

| profile / sourceKey | 書誌・版・入力 | Drive論理パス / Git manifest | owner / stats47での用途 |
| --- | --- | --- | --- |
| `prefecture-deviation` / `prefecture-deviation` | 久保哲朗『47都道府県の偏差値』小学館、2018年2月、ISBN 978-4-09-825317-3。スキャンPDF 6件 | `参考文献/47都道府県の偏差値/2018年版` / `data/source-inventory/prefecture-deviation/2018/source-bundle-manifest.json` | `open-data-curator`。ランキング・survey・theme・記事の候補発見。書誌は国立国会図書館で確認済み。図表の権利と一次資料の照合までは`rights-hold` |
| `prefecture-databook-2021` / `prefecture-databook` | 『2021都道府県DataBook』2021年版。地域別PDF 8件、補助PNG 7件 | `参考文献/2021都道府県DataBook/2021年版` / `data/source-inventory/prefecture-databook/2021/source-bundle-manifest.json` | `area-curator`。県シンボル・特産品候補、area・ranking・theme・記事。数値は公的統計から再取得 |
| `claude-skills-guide-2026` / `claude-skills-guide` | 『Claudeスキル構築ガイド』2026年版、`guide.pdf` 1件 | `参考文献/Claudeスキル構築ガイド/2026年版` / `data/source-inventory/claude-skills-guide/2026/source-bundle-manifest.json` | `knowledge-curator`。stats47のagent・skill・内部文書改善だけに使い、統計ページや公開記事の根拠にはしない |
| `kakei-marketing-2015` / `kakei-marketing` | 吉本佳生『マーケティングに使える「家計調査」 世界最大の消費者ビッグデータは「宝の山」だ』講談社、2015年7月、ISBN 978-4-06-219375-7。Kindle画面のスキャンPDF 1件・307ページ（縦書き・text layerなし） | `参考文献/マーケティングに使える家計調査/2015年版` / `data/source-inventory/kakei-marketing/2015/source-bundle-manifest.json` | `open-data-curator`（分析・論点の台帳）、展開は`data-ingester`（new-metric）・`theme-designer`（evidenceTopics）・`article-writer`（記事）。書誌は講談社公式ページで確認済み。\1
2026-09-10 に Drive 直下へ未整理のまま置かれていた Kindle 画面スキャン 7 冊を profile 化し、S0 保全と S1 ページ画像 (`pages/pNNNN.jpg`、contentCrop 無し) まで進めた。
奥付ページが Kindle のレビュー画面で終わるため刊行年・ISBN を確認できず、版は `unknown` / Drive folder `版不明` とする。
その後 S2 (Markdown 文字起こし) と S4 台帳まで到達したが、台帳は論点の台帳を持たず、重複・出典記述に当たらない本文ページまで
既定の「判別不能」へ落ちていた。2026-10-08 のオーナー判断で 7 冊ともサイトのネタ元として扱い、`kakei-marketing` と同じ形の
論点台帳 `data/source-inventory/<sourceKey>/<edition>/analyses.json` (JSON Schema `data/source-inventory/analyses.schema.json`。2026-10-13 に packages/ から移した) で全ページをページ範囲ごとに解決する。
表紙・目次・奥付・重複スキャンも範囲と理由を台帳に書き、範囲に入らないページがあれば `source-inventory build` が止まる。
数値は書籍から取らず一次資料で再取得し、一次資料に辿れない項目 (民間調査・独自集計・俗説) は `primary-source-unavailable` に留める。

| profile / sourceKey | 書誌・入力 (2026-09-10 表紙・末尾ページで確認) | Drive論理パス / Git manifest | owner / stats47での用途 |
| --- | --- | --- | --- |
| `capital-city-guide` / `capital-city-guide` | 南部泰則『47都道府県 県庁所在地ガイド: 地理・文化・観光・産業を一冊でわかりやすく紹介』Kindle 個人出版。スキャン 150p (1600×1836px) | `参考文献/47都道府県県庁所在地ガイド/版不明` / `data/source-inventory/capital-city-guide/unknown/source-bundle-manifest.json` | `area-curator`。area 編集の候補発見のみ。解説文・写真を複製しない |
| `money-health-ranking` / `money-health-ranking` | 荒木宏香・宮本勝浩・村上和巳・花谷美枝・種市房子・週刊エコノミスト編集部『おカネと健康 都道府県ランキング』週刊エコノミスト ebooks (毎日新聞出版)。スキャン 60p (1600×1812px) | `参考文献/おカネと健康 都道府県ランキング/版不明` / `data/source-inventory/money-health-ranking/unknown/source-bundle-manifest.json` | `open-data-curator`。ranking / survey / theme の候補発見。数値は一次資料で再取得 |
| `yabai-kenmin-ranking` / `yabai-kenmin-ranking` | 『全国47都道府県 やばい県民ランキング』著者未確認。スキャン 50p (1600×1812px) だが表紙が 20 ページ重複し本文は 62% で途切れる (一意ページ 28) | `参考文献/全国47都道府県やばい県民ランキング/版不明` / `data/source-inventory/yabai-kenmin-ranking/unknown/source-bundle-manifest.json` | `open-data-curator`。書籍の順位は俗説で統計根拠にしない。論点のうち公的統計で確かめられるものだけを既存 metric へ接続し、残りは `primary-source-unavailable`。再スキャンするまで不完全 |
| `amusement-shop-density` / `amusement-shop-density` | 雨堤孝一『全国都道府県遊技営業店密度ランキング: 風俗営業許可件数 風営法ランキング』(風営法ランキングシリーズ②) Kindle 個人出版。スキャン 15p (1600×1812px) | `参考文献/全国都道府県遊技営業店密度ランキング/版不明` / `data/source-inventory/amusement-shop-density/unknown/source-bundle-manifest.json` | `open-data-curator`。警察庁「風俗営業等の状況」等の一次資料で再取得する候補発見 |
| `gis-business-guide` / `gis-business-guide` | ESRIジャパン株式会社『図解入門ビジネス 最新GIS[地理情報システム]のビジネス活用がよ〜くわかる本』秀和システム、2022-10-28刊 (ISBN 978-4-7980-6650-9、2026-09-14書誌確認済み)。スキャン 230p (800×1030px) | `参考文献/最新GISのビジネス活用がよ〜くわかる本/2022年版` / `data/source-inventory/gis-business-guide/2022/source-bundle-manifest.json` | `geo-analysis-curator`。手法・用語は内部参照 (`context-only`)。書籍の事例を公的な空間データと既存 metric で再現できる論点だけを Geo 分析・記事の候補にする |
| `prefecture-ranking-consumption` / `prefecture-ranking-consumption` | 久保哲朗『統計から読み解く 47都道府県ランキング 消費・子供・スポーツ編』日東書院本社、2020-07刊 (ISBN 978-4-528-02297-3、2026-09-14書誌確認済み) | `参考文献/統計から読み解く47都道府県ランキング 消費・子供・スポーツ編/2020年版` / `data/source-inventory/prefecture-ranking-consumption/2020/source-bundle-manifest.json` | `open-data-curator`。`prefecture-deviation` と同著者。ranking / survey / theme / 記事の候補発見。数値は一次資料で再取得 |
| `average-income-ranking` / `average-income-ranking` | 『都道府県別平均年収ランキング: 47都道府県の収入と生活コストから見える"実質手取り"と衆学の旅』著者未確認、Kindle 個人出版。スキャン 110p (1600×1836px) だが本文は 84% で途切れる | `参考文献/都道府県別平均年収ランキング/版不明` / `data/source-inventory/average-income-ranking/unknown/source-bundle-manifest.json` | `open-data-curator`。既存 Kindle 企画『実質手取りの地図』の競合参照を兼ねる。書籍の年収・生活費は出典のない目安なので使わず、県ごとの話題を既存の賃金・家賃・物価 metric と県ページへ接続する。再スキャンするまで不完全 |
| `visual-japan-data` / `visual-japan-data` | にゃんこそば 著・宮路秀作 監修『ビジュアルでわかる日本 データに隠された真実』SBクリエイティブ、2023-12-19刊 (ISBN 978-4-8156-1520-8、2026-10-28書誌確認済み)。Kindle 画面スキャン 330p (800×1030px)、p324-330 は Kindle の読了画面で本文なし | `参考文献/ビジュアルでわかる日本 データに隠された真実/2023年版` / `data/source-inventory/visual-japan-data/2023/source-bundle-manifest.json` | `open-data-curator`。地理・人口・気候などを地図で可視化した事例集。ranking / theme / area / 記事・SNS の題材と可視化手法の参照。数値は一次資料で再取得 |
| `color-japan-map` / `color-japan-map` | 重永瞬『統計から読み解く色分け日本地図』彩図社、2022-02-21刊 (ISBN 978-4-8013-0583-0、2026-10-28書誌確認済み)。Kindle 画面スキャン 90p (800×1030px)、p83-90 は Kindle の読了画面で本文なし | `参考文献/統計から読み解く色分け日本地図/2022年版` / `data/source-inventory/color-japan-map/2022/source-bundle-manifest.json` | `open-data-curator`。市町村単位の統計を色分けした地図の事例集。ranking / theme / area / 記事・SNS の題材と市町村コロプレスの参照。数値は一次資料で再取得 |
| `tokyo-kakusa-data` / `tokyo-kakusa-data` | にゃんこそば『データでわかる東京格差 数値の「可視化」で真実をあぶりだす』SBクリエイティブ、2025-10-15刊 (ISBN 978-4-8156-3123-9、2026-10-28書誌確認済み)。Kindle 画面スキャン 300p (800×1030px)、p300 は Kindle の読了画面で本文なし | `参考文献/データでわかる東京格差/2025年版` / `data/source-inventory/tokyo-kakusa-data/2025/source-bundle-manifest.json` | `open-data-curator`。`visual-japan-data` と同著者。東京の区・沿線・年収・子育て・不動産の格差をオープンデータで地図化。area (東京の区市町村) / theme / 記事・SNS の題材と可視化手法の参照。数値は一次資料で再取得 |
| `folktales-encyclopedia` / `folktales-encyclopedia` | 花部英雄・小堀光夫 編『47都道府県・民話百科』丸善出版、2019-11刊 (ISBN 978-4-621-30418-1、340p、2026-12-20 国立国会図書館で書誌確認)。紙の本の見開きスキャンを 1 ページずつに分けた PDF 314p と同数のページ画像、オーナーが作った OCR 全文 (`ocr-raw/`)。スキャンは本の p307 (参考文献) までで奥付は無い。画像番号 = 本のページ + 5 | `参考文献/47都道府県・民話百科/2019年版` / `data/source-inventory/folktales-encyclopedia/2019/source-bundle-manifest.json` | `area-curator`。県ページの節「昔話と伝説」の題材選定に使う索引だけ (題名・伝承地・本が挙げる出典資料名・本のページ)。世間話は使わない。backlog `AREA-FOLKTALES-01〜03` |

2026-08-29の全ページ処理・台帳生成結果は次のとおり。全資料で内部照合用cropを1件ずつ実見し、原本、OCR本文、
ページ画像、crop画像をGit・R2・公開assetへ保存していない。

| profile | PDF / ページ | resolution | coverage / 次の境界 |
| --- | ---: | --- | --- |
| `prefecture-deviation` | 6 / 103 | `rights-hold` 103 | 100%。書誌は確定済み。図表権利と一次資料が確定するまで公開禁止 |
| `prefecture-databook-2021` | 8 / 580 | `combined-analysis` 61 / `context-only` 19 / `not-applicable` 500 | 100%。80件は県公式等を根拠に既存area/editorial責務へ接続 |
| `claude-skills-guide-2026` | 1 / 33 | `context-only` 7 / `not-applicable` 26 | 100%。7件をagent・skill・内部文書の改善方針へ接続 |
| `kakei-marketing-2015`（2026-09-05） | 1 / 307 | `combined-analysis` 259 / `new-metric` 13 / `reuse-existing-metric` 3 / `context-only` 27 / `not-applicable` 5 | 100%。分析・論点33件＋県庁所在市47件をauthored inventory（§4.4）で解決。内部cropは未実施（Kindle画面のスキャンで図表はページ画像で照合） |

Kindle画面のスキャン（`kakei-marketing`）は縦書きのためprofileの`ocrLanguages`を`jpn_vert`・psm 5にし、
読解時はKindleのUI枠を除いた領域だけをOCRする（枠を含めると縦書きの読み始めが欠ける）。Drive の版 folder は
ローカルマウント (`resolveVaultRoot()` が解決、`STATS47_SOURCE_VAULT_ROOT` で上書き) から直接 `restore` する。

`kakei-marketing-2015` は revision 2 で1ページ1枚のページ画像を同梱した（`pages/pNNNN.jpg`＝UI枠を除いた本文領域・220dpi・307枚、
`transcripts/pNNNN.txt`＝同画像の縦書きOCR・307本、`page-dims.json`＝crop枠と解像度の記録、PDF 1件）。
OCRや図クロップの品質確認、図表ページの目視照合はこの`pages/`を使い、PDFの再レンダーを繰り返さない。
`transcripts/`は照合用で、数値の確定には使わない。
revision 3（2026-09-05）は `md/pNNNN.md`（Markdown文字起こし307本・frontmatter page/kind/figures）と `figures/`（図表crop113枚）・`crop-manifest.json` を加えた
1,037 file・約133MB で、`stage-status` は S0〜S4 すべて到達。文字起こしは Workflow で本文ページを sonnet、図表ページと crop 座標を opus に分業して作成した。
書籍の本文・図表を読む作業は今後 `md/` と `figures/` を restore して行い、PDF や OCR を再処理しない。

**保存レイアウトは 2026-09-10 に tar bundle から展開配置へ移行した**（`.claude/rules/reference-source-standards.md` §2）。
Drive の版 folder には PDF・`pages/`・`transcripts/`・`md/`・`figures/`・補助 file がそのまま置かれ、Git manifest (schemaVersion 2) の
`files[]` と sha256 で照合する。旧 bundle (part / `r<N>` manifest) と直下に散らばっていた生 PDF 16 本は `参考文献/_移行前/` へ退避済みで、
全 profile の `verify --vault` 通過を確認したら削除してよい。

ローカル復元先は全資料とも
`$TMPDIR/stats47-source-vault/work/<sourceKey>/<edition>/<sourceRootName>/`、派生物は
`$TMPDIR/stats47-source-vault/derived/<sourceKey>/<edition>/r<N>/`である。repo内へ原本・派生物を置かない。

## 2. inventory contract

`prepare`が生成する`processing-manifest.json`をそのrunの入力母数とする。PDFごとに安定ID、相対path、bytes、
SHA-256、ページ数、ページサイズ、暗号化状態、先頭ページのtext layer文字数を保持する。抽出ページごとに
`extractions/<pdf-id>.json`、クロップごとに`crop-manifest.json`へ入力PDF SHA、ページ、DPI、抽出engine、
box、出力SHAを記録する。これらは一時派生物でGit SSOTにしない。

公開候補へ進める項目は、既存のauthored SSOTへ次のresolutionを伴って登録する。

- `reuse-existing-metric`: 同一定義の既存metricへ接続する。
- `new-metric`: 一次資料から都道府県値を再取得でき、独立指標として採択する。
- `combined-analysis`: theme・area・記事の構成要素として既存指標と統合する。
- `context-only`: 一次資料で確認した背景だけを独自表現で使う。
- `primary-source-unavailable`: 一次資料を特定できず公開しない。
- `rights-hold`: 書誌・権利・利用条件が未解決で公開しない。
- `not-applicable`: stats47の統計・運用目的に適合しない。

資料単位の完了率は`resolution確定項目数 / 抽出候補数`とする。PDF全ページが処理母数に含まれ、除外項目にも
理由があることを100%完了条件とする。OCR本文、書籍内の数値列、クロップ画像そのものはauthored inventoryに保存しない。

## 3. 文字抽出・OCR・画像クロップ契約

共通CLIは`packages/ops/src/source-vault/source-processing.mjs`である。

```bash
# Drive のローカルマウント上の版 folder を manifest と照合し、OS 一時領域へ複製
npm run source-vault -- verify --profile <profile> --manifest <manifest> --vault
npm run source-vault -- restore --profile <profile> --manifest <manifest>

# 全PDFを検査し、処理workspaceを生成
npm run source-vault:process -- prepare --profile <profile>

# 明示したページだけを画像化し、text layerが乏しければ日本語OCRへfallback (--mode image はページ画像のみ = S1)
npm run source-vault:process -- extract --workspace <derived-dir> --document <pdf-id-or-path> --pages 1,3-5 --mode auto

# crop-spec.jsonに指定したpixel boxだけを内部照合用に切り出す
npm run source-vault:process -- crop --workspace <derived-dir> --spec <derived-dir>/crop-spec.json

# agentが書いた md/pNNNN.md (Markdown文字起こし) の全ページ有無・frontmatter・figure参照を検査
npm run source-vault:process -- md-check --workspace <derived-dir> --check

# derivedの pages / transcripts / md / figures / page-dims を次revisionのsource rootへ配置
npm run source-vault:process -- stage --workspace <derived-dir> --revision <N+1>
# manifest を作り直し、Drive の版 folder へ差分複製 + readback
npm run source-vault -- create --profile <profile> --manifest <manifest> --force
npm run source-vault -- upload --profile <profile> --manifest <manifest>

# manifestのcomponentCountsから S0保全〜S4台帳 の到達段階を読む
npm run source-vault:process -- stage-status --profile <profile>

# 全ページを候補母数にして解決台帳を生成・検証
npm run source-vault:inventory -- build --profile <profile>
npm run source-vault:inventory -- coverage --profile <profile> --check

# work / derivedをprofile単位で削除
npm run source-vault:process -- cleanup --profile <profile>
```

- `--pages all`は`--allow-all-pages`を同時指定しない限り拒否し、意図しない全冊処理を防ぐ。
- `auto`はPDF text layerを優先し、実文字40字未満のページだけ`jpn+eng`のTesseractへfallbackする。
- `ocr`は目視検証が必要なスキャンに明示使用し、OCR文字列だけで数値を確定しない。
- crop specは`internalUseOnly:true`、`publicOriginalReuse:"forbidden"`、ページ参照、利用目的、
  stats47での意図、`primarySourceRequired:true`が無ければ失敗する。
- 座標がページ画像外へ出るcrop、PDF SHA不一致、既存出力への暗黙上書き、repo内の入出力は拒否する。
- ページ画像はprofileの`processing.pageImage` (dpi / format / quality / `contentCrop`) を適用して1ページ1枚で出し、render条件と
  本文領域の座標を`page-dims.json`へ記録する。Kindle画面のようにUI枠を含むスキャンは`contentCrop`を必須とする。
- 処理段階 (S0保全 → S1ページ画像 → S2文字起こし → S3図クロップ → S4台帳 → S5展開) と版 folder 内 directory
  (`pages/` `transcripts/` `md/` `figures/`) の契約は `.claude/rules/reference-source-standards.md` §3、運用手順は
  skill `/process-reference-source` (owner `open-data-curator`) を正典とする。段階が進むたびに revision を上げる。

## 4. 一次資料・権利・mapping

### 4.1 47都道府県の偏差値

OCRとクロップは、掲載テーマ、統計名、調査主体、調査年を探す内部作業に限定する。書誌は
[国立国会図書館サーチ](https://ndlsearch.ndl.go.jp/books/R100000002-I028765909)で確定済みだが、表・図・本文の
権利判断が終わるまでは全項目を`rights-hold`とする。数値はe-Stat、各省庁、
自治体等の一次資料で定義、年度、単位、47県粒度を再確認し、書籍値をR2へ入れない。

### 4.2 2021都道府県DataBook

県シンボル、特産品名、産地は候補発見に使えるが、県公式、市町村、JA、農林水産省等で裏取りする。
解説文、写真、地図、図案、表組みは複製しない。areaへの配置は`.claude/rules/area-databook-standards.md`と
`databook-editorial` skillを通し、統計値はe-Stat等から再取得する。

### 4.3 Claudeスキル構築ガイド

対象はagent prompt、skill構造、検証手順に関する内部レビューだけである。公開コンテンツの引用元、統計出典、
ランキング候補にはしない。採択する判断は既存の`.claude/rules/`またはskillへ要約して統合し、PDF本文、
スクリーンショット、ページ構成を複製しない。

### 4.4 マーケティングに使える「家計調査」（吉本佳生・講談社 2015）

第1部（経済理論をくつがえすデータ分析編・5章）と第2部（47都道府県庁所在市別食生活データ編）、はじめに・おわりにを、
**分析・論点単位のauthored inventory** `data/source-inventory/kakei-marketing/2015/analyses.json`
（TS入口は同ディレクトリ`index.ts`、型は`KakeiMarketingAnalysis`）で解決する。source-inventory CLIは同じJSONを読み、
ページ範囲→解決結果を決定的に展開する（範囲の重複・未知resolutionはbuildが拒否）。各項目は書籍の文章・図表・数値を
持たず、stats47として検証する独立した問い・ページ範囲・既存metric・一次資料・次の制作単位だけを持つ。

| 章 | 論点数 | 主な解決 | stats47での受け皿 |
| --- | ---: | --- | --- |
| はじめに | 1 | `combined-analysis`（学力×ほうれんそう・かれい、ぎょうざ・納豆） | 既存metric＋`spinach-consumption-ranking`更新 |
| 第1章 秋田の小学校教育 | 7 | `new-metric`（全国学力・学習状況調査の47県正答率）、`reuse-existing-metric`（進学率・就職率）、`combined-analysis`（教育投資効率＝国公立大学授業料÷教育費、年収五分位×教育費）、`context-only`（所得シェア、進学率報道の検証） | education-culture evidenceTopic、型D/B記事、教育費metricのnote整備 |
| 第2章 カフェでは紅茶を売れ | 9 | `context-only`（読み方＝シェア・数量×価格・格付け）、`combined-analysis`（食料/衣料/教育、逆進品目、感情に払う医薬・医療、高所得に売れる食料品、自動車、家電、教養娯楽、旅行） | 年収五分位の型D記事群（既存`income-quintile-*`の拡張）、型D2（れんこん・さやまめ・柑橘・ゴルフ） |
| 第3章 冬服バーゲン | 4 | `combined-analysis`（衣料品×年収、バーゲン成功条件＝月次数量×購入価格×CPI、帽子・ネクタイ・ストッキングの縮小、腕時計・かばん） | 月次接地器の新設が前提の型C記事、/japan時系列候補 |
| 第4章 エンゲル係数 | 4 | `combined-analysis`（論理の方向・五分位・年齢階級・都市別×県民所得）、`new-metric`（情報通信係数＝情報通信関係費÷消費支出のcalculated metric） | real-income / consumer-prices evidenceTopic、`engel-coefficient-prefecture-ranking`更新、型B散布図 |
| 第5章 食パン・酒類・魚介 | 6 | `combined-analysis`（酒類の構造変化、食パン・マーガリンのギッフェン財、外食業態、ぎょうざの集計ルール、生鮮魚介18種の東西）、`context-only`（酒税増税案） | fishery-marine evidenceTopic、既存酒類・魚介記事の更新、型C（CPI×数量） |
| 第2部 47都市 | 48 | `context-only`（凡例）、`combined-analysis`×47（`areaCodes`付き） | `<pref>-food-culture`記事シリーズ（既存9本の更新＋38本の新規）、areaページの食文化編集候補 |
| おわりに | 1 | `context-only`（地産地消の光と影） | 産地×消費地の型B記事 |

- 各論点は家計調査の切り口台帳 `data/surveys/lenses/kakei-chousa.json` の切り口へ `lensIds` で結ぶ (2026-11-02)。章ごとの受け皿 (上表) は
  論点の出どころの記録で、展開の単位は切り口である。切り口 × チャネルの進み具合は `npm run surveys:lenses:status -- --survey kakei-chousa`。
- 年間収入五分位階級別・世帯主年齢階級別・月次の分析は**全国集計**であり、都道府県値ではない。`geoScopes: ["japan"]`の項目は
  `/ranking`へ載せず、`/japan`時系列と記事（`fetch-quintile-data.ts`等の接地器）で扱う。
- 都道府県庁所在市の値は県全体ではない。第2部の県別項目は`areaCodes`で県へ写像するが、記事・areaページでは
  「県庁所在市の二人以上世帯」である旨を必ず注記する（`subtitle`の既存規約と同じ）。
- 「ぎょうざ消費日本一」「納豆」のように集計ルール（対象都市・テイクアウトのみ・冷凍は別分類）で誤読しやすい品目は、
  ranking noteと記事の`[!WARNING]`で明記する。
- 書籍の格付け（「+++」）や指数化した図表は再掲しない。同じ問いを最新年の家計調査で再計算し、独自の図表で示す。

全資料で、一次資料URL、取得日、利用条件URL、対象年度、単位、地域粒度、変換式、検証コマンドを
`.claude/rules/data-provenance-standards.md`の既存contractへ接続する。新しい公開taxonomyや保存層は作らない。

### 4.5 47都道府県・民話百科（花部英雄・小堀光夫 編・丸善出版 2019）

本書の再話・要約・解説 (話型の説明・採話者の評価) は著作物で、stats47 は広告付きの公開サイトなので、本文・要約・言い換えを公開物へ出さない。本から取ってよいのは事実だけ (都道府県ごとの話の題名・伝わる地名・本が挙げる出典資料名・本のページ) で、索引 `data/source-inventory/folktales-encyclopedia/2019/index.json` にだけ置く。OCR 全文はリポに入れない。

- 県ページのあらすじは、パブリックドメインの原資料 (青空文庫・国立国会図書館デジタルコレクションの保護期間満了資料)、本が挙げる出典の原資料、自治体・教育委員会・観光協会の公開ページだけを材料に独自の文で書き、各話に URL と確認日を付ける。どれでも確かめられない話は `primary-source-unavailable` として載せない。
- 本は各話ではなく節の末尾で参考文献として 1 回だけ示す。
- 公開前に、各あらすじと OCR 全文 (一時領域へ復元したもの) を比べ、13 字以上の一致があれば止める。原資料の本文とも同じ検査をする。
- 本が由来に注意を書いている話 (和人がアイヌの伝説風に創作した話など) は索引で `caution` を付け、載せるなら由来を明記する。差別的な内容の話は載せない。
- 題名は OCR が太字の見出しを拾えない (本文に溶けるか化ける) ため、ページ画像から読む。見出し (おもな民話(昔話)/(伝説)) が OCR に無い県はページ画像と照合する。

## 5. 実行順と停止・承認境界

1. `npm run source-vault:ready`で5profileのmanifest、active仕様、Poppler、Tesseract日本語（縦書きは`jpn_vert`）、ImageMagickを確認する。
2. Drive folderをreadbackし、owner-only、manifest、全partの名前とsizeを確認する。
3. 一時downloadへ取得し、`verify`、`restore`、`prepare`の順でhashと全入力を確定する。
4. PDF・ページを明示して`extract`し、必要な範囲だけcropする。OCR・cropは必ず原ページと目視照合する。
5. inventoryへページ参照と候補だけを登録し、一次資料・rights・既存metric重複を解決する。
6. 一次資料から再取得した値・独自記述だけを既存SSOTへ反映し、各ownerのvalidatorを通す。
7. `cleanup`後に`npm run source-vault:check`を通す。

Driveの共有、part/manifest/SHA不一致、PDF破損、OCRと原本の不一致、一次資料不明、単位・年度・地域粒度不一致、
権利不明では停止する。remote R2、git push、PR、deploy、外部公開は対象と検証結果を示して別途承認を得る。

## 6. 検証と完了条件

```bash
npm run source-vault:ready
npm run source-vault:test
npm run source-vault:inventory:check
npm run source-vault:check
npm run docs:check
```

処理基盤の準備完了は、5profileすべてでmanifestとactive仕様が一致し、PDF入力が1件以上あり、日本語OCR、
ページ画像、rights-gated crop、profile単位cleanupを同じCLIで実行でき、repo内残存をCIが拒否する状態とする。
コンテンツ展開の完了は、資料別inventory coverage 100%、公開候補の一次資料・rights・provenance 100%、
書籍値の直接投入0、原文・元図・cropの公開0を満たすこととする。

生成stateの正典は`data/source-inventory/<sourceKey>/<edition>/{inventory,summary}.json`、資料別の
authored方針とガイド採択結果は`packages/data-configs/src/evidence-inventory/`である。生成stateはOCR本文、
書籍内の数値、画像pathを保持せず、全ページへ解決結果と再開条件だけを残す。

## 地方財政講座の資料ごとの取扱い（LOCAL-FINANCE-COURSE-01）

担当は open-data-curator。下記は入手ファイルの表題で、書誌や版の未確認分を推定しない。各版の入力は source.pdf。例外を除き本書の処理・復元契約を適用する。

| sourceKey | 資料と版 | private Drive 内の配置 | 対応する講義 |
|---|---|---|---|
| finance-local-tax | 税金の使われ方 地方財政のすべて（版不明） | 参考文献/税金の使われ方 地方財政のすべて/版不明 | 01〜06 歳入と歳出 |
| finance-assembly | 市議会議員必読！議員として「最低限」知っておきたい自治体の財政知識（版不明） | 参考文献/市議会議員必読！議員として「最低限」知っておきたい自治体の財政知識/版不明 | 13〜19 議会の決算審査 |
| finance-allocation | 議員が知っておきたい地方交付税（版不明） | 参考文献/議員が知っておきたい地方交付税/版不明 | 07〜09 交付税の算定 |
| finance-system | 財政のしくみがわかる本（版不明） | 参考文献/財政のしくみがわかる本/版不明 | 01〜03 国と地方の役割 |
| finance-primer | 30分でわかる！財政学入門（版不明） | 参考文献/30分でわかる！財政学入門/版不明 | 01〜06 公共サービスの分担 |
| finance-whitepaper | 地方財政白書（令和８年度）（2026年版） | 参考文献/地方財政白書（令和８年度）/2026年版 | 01〜24 全国動向と制度の定義 |
| finance-plan | 200201 令和２年度地方財政計画の概要(抜粋)（2020年版） | 参考文献/200201 令和２年度地方財政計画の概要(抜粋)/2020年版 | 02 予算と計画の違い |
| finance-measures | 201212 令和３年度地方財政対策の概要（2021年版） | 参考文献/201212 令和３年度地方財政対策の概要/2021年版 | 08 交付税の歴史的背景 |

- 設定は config/source-vault.json の各 profile、manifest は data/source-inventory/<sourceKey>/<edition>/source-bundle-manifest.json。版不明の edition は unknown。復元先は OS 一時領域 stats47-source-vault/work/<sourceKey>/<edition>/<資料名>/。全ページを対象に PDF のページ数を照合する。
- 民間書籍は読者の論点整理に限る。政府資料も版・個別の権利を確認できない部分は rights-hold。いずれも画像・本文・抽出値を転載しない。総務省の現行決算カード、地方財政状況調査とデジタル庁の財政項目の定義を開き直し、対象年度・会計と単位を確かめ、講座と local-finance テーマの比較演習に独自の解説を載せる。旧年度の制度説明を現行扱いしない。
- 原本照合後、共通 extract のページ画像・テキスト層を優先。画像ページは日本語 NDLOCR-Lite で補う。機械文字起こしは未校正と区別し、無文字・読取不能・表はページ番号で戻れるようにする。OCR 数列は配信に使わない。文字起こしの件数と台帳 coverage の双方を検査。画像と本文は私的保管、公開側は出典・処理ハッシュ・採否のみ。
