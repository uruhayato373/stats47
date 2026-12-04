---
name: project_kakei_marketing_book_pipeline
description: 吉本佳生『マーケティングに使える「家計調査」』(2015) を source-vault profile kakei-marketing-2015 として保全・全ページ解決済み。展開は backlog KAKEI-MARKETING-CONTENT-01。Kindle縦書きスキャンのOCR手順とDriveマウント経路の要点
metadata:
  node_type: memory
  type: project
  originSessionId: 78c7e753-be3e-44e0-a16c-0ad0c536109c
  modified: 2026-09-05T00:36:13.208Z
---

2026-09-05 に『マーケティングに使える「家計調査」』(講談社・ISBN 978-4-06-219375-7・307ページ Kindle画面スキャン) を
`kakei-marketing-2015` profile で Drive `stats47/参考文献/マーケティングに使える家計調査/2015年版/` へ bundle 化 (r1) し、
分析・論点 33 件 + 県庁所在市 47 件を `data/source-inventory/kakei-marketing/2015/analyses.json` に authored (2026-10-13 に packages/ から移した)。
inventory は coverage 100%。展開 (new-metric 2 件・記事 wave・県別食文化シリーズ) は `.claude/todo/backlog.md` の
`REFERENCE-EXPANSION-{NOTE,BLOG,SNS,SITE}-01` と展開記録 `data/source-inventory/expansion.json` (旧 `KAKEI-MARKETING-CONTENT-01` は 2026-09-14 に完了記録なしで消えていた)、契約は doc 46 §4.4。

**Why:** 書籍の論点は既存 kakei-chousa metric (694 件) でほぼ再現できるが、全国集計 (年収五分位・年齢階級・月次) は都道府県値ではないので
/ranking へ載せない、という境界を台帳側で固定する必要があった。

**How to apply:**
- この Mac は Google Drive をローカルマウントしている (`~/Library/CloudStorage/GoogleDrive-uruhayato373@gmail.com/マイドライブ/`)。
  2026-09-10 から vault は展開配置 (tar bundle 廃止) で、`source-vault restore/upload/verify --vault` がマウントを自動解決する
  → [[project_source_vault_expanded_layout]]。ファイルは dataless (初回アクセスで取得) なので大きい PDF は最初だけ遅い。
- Kindle 画面の縦書きスキャンは `jpn_vert` + psm 5。**Kindle の UI 枠を含めたまま OCR すると縦書きの読み始め (右端) が欠ける**ので、
  読解用には内容領域だけ crop する (220dpi なら `1970x2550+236+268`)。図表ページは OCR が崩れるのでページ画像を Read で見る。
- 新しい参考文献を足すときは: config profile → `source-vault create` → state manifest → Drive へ配置 → `prepare` →
  `extract --pages all --allow-all-pages` → authored JSON → `source-inventory build`。テスト 3 本 (profile 数 5) と
  `EvidenceSourceKey` / `REFERENCE_SOURCE_POLICIES` / doc 46 (sourceKey の記載が readiness 契約) を同時に更新する。
- revision 2 = PDF + `pages/pNNNN.jpg` 307 枚 (UI枠除去済み 220dpi) + `transcripts/` 307 本 + `page-dims.json`、revision 3 = + `md/` + `figures/` + `crop-manifest.json` (1,037 file)。いまは Drive の版 folder に展開されたまま置かれている。
  ページ画像を同梱したのはオーナー指示 (OCR・図クロップの品質確認に使う)。図表ページは transcript が崩れるので `pages/` を Read で見る。
- **段階処理の運用 (2026-09-05 ルール化)**: PDF→ページ画像→Markdown文字起こし→図クロップ→台帳は S0〜S5 の stage 契約
  (`reference-source-standards.md` §3) と skill `/process-reference-source` (owner open-data-curator) で管理する。ページ画像の
  dpi / format / `contentCrop` は profile の `processing.pageImage` に宣言し、`extract` が `page-dims.json` に記録する。
  Markdown 文字起こしは agent が `md/pNNNN.md` (frontmatter page/kind/figures) に書き、`md-check --check` で全ページ検査、
  `stage --revision N+1` → `source-vault create` で次 revision に積む。到達段階は `stage-status` で読む。**r3 (2026-09-05) で S0〜S4 すべて到達**: `md/` 307 + `figures/` 113 (crop-manifest 同梱)、2 part 133MB。
  文字起こしは Workflow で sonnet (本文 12p/agent) と opus (図表 8p/agent + 混在ページの crop 後追い) に分業し、38 agent・約 40 分・約 17.8M subagent tokens で完了した。図表ページは OCR 文字数 <260 かかな比率 <0.25 で事前分類できる。
- **展開 (S5) の接地器と分業 (2026-09-05)**: 既存記事更新・新規記事・県別食卓 47 本・月次型C は Workflow (writer sonnet → quality-gate →
  critic opus/sonnet → fix → delta 再審査) で回す。スクリプトは `~/.claude/projects/-Users-minamidaisuke-stats47/<session>/workflows/scripts/`
  (`kakei-existing-article-update` / `kakei-new-articles-wave-a` / `kakei-food-culture-update` / `kakei-wave-b-monthly`)。
  接地器: `build-kakei-quantity-price.mjs` (食料 125 ペアを数量指数×価格指数に分解、47 県庁所在市平均=100、閾値 120、findings カード) と
  `fetch-kakei-monthly.mjs` (e-Stat 0003343671/0003343670 月次 全国 + CPI 0003427113、annual/monthly/months-by-year、購入単価=金額÷数量、source.json kind:estat)。
  R2 の kakei values.json には全国行 (00000) が無いので基準は 47 市平均で代用し、記事側で明記する。
- **公開の段取り**: 別 worktree `/Users/minamidaisuke/stats47-kakei-publish` (branch kakei-publish、`node_modules` は本体へ symlink) で
  記事 ≤10 slug/commit → `git push origin HEAD:develop` → `blog-auto-publish.yml` (diff HEAD~1..HEAD)。新 metric を足したら
  `npm run generate:ranking-prominence --workspace apps/web` を忘れると pre-commit が止まる。pre-commit は Workflow 並走中 35〜40 分かかる。
  新 metric へリンクする記事は KNOWN keys を含む code commit が develop に載ってからでないと CI の quality-gate (soft 404 lint) で skip される。
- **公開で実際に踏んだ罠 (2026-09-06)**: ①新規 slug と title を変えた既存記事は `generate-blog-thumbnails.ts` が「記事固有背景がありません / AI背景promptが変わりました」で fatal になる → 公開前に `npm run blog-images:codex -- request-article --slug <slug> --article contents/blog/<slug>/article.md` → `mcp__codex__codex` (read-only・never) で `$imagegen` 1 枚 → `ingest-article` で `assets/blog/article-backgrounds/<slug>.jpg` を作り、記事と同じ commit に載せる (prompt hash は title + visualType/motif。description 変更は無関係)。②push トリガーの `blog-auto-publish` は diff 分に加えて contents/blog の未公開ドラフト全部を reconcile するので、他セッションの背景無し記事があると alphabetical 順で fatal → 自分の slug は `gh workflow run blog-auto-publish.yml -f slugs=...` で明示 dispatch する (concurrency group `r2-write` は pending 1 本しか持てず、後続 push が pending dispatch を cancel する)。③Workflow の `resumeFromRunId` は 2 回目の resume で cache が効かず全 agent が再実行された (16 本で ~15M tokens)。失敗分だけ新規 run にして args を絞る方が安い。④サーバー側レート制限 (usage limit ではない) は同時 ~25 agent で連発する。Workflow は 16 + 5 程度までに分けて起動する。
- **2026-09-06 の完遂セッションで踏んだ罠**: ①`$TMPDIR/stats47-source-vault/` と scratchpad はセッションを跨ぐと消える。復元は `npm run source-vault -- restore --profile kakei-marketing-2015 --manifest data/source-inventory/kakei-marketing/2015/source-bundle-manifest.json` (マウントを自動解決、md 307 ページが戻る)。県別 batch の args (`{slug,prefCode,prefName,city,pages}`) は `analyses.json` の `a06-01`〜`a06-47` の question 「◯◯市(◯◯県)」を parse し `data/areas/master/prefectures.json` (`prefCode`/`prefName`) で県コードを引いて再生成できる。②`build-kakei-quantity-price.mjs` の `counts` は「他の〜」残余品目を**除いた**数で `rows` より少ない (仕様)。記事が counts をそのまま「N 品目」と書くと図・生データと食い違う。`countsNote` を full JSON に足して writer/critic 双方の prompt にも明記した (shizuoka/nara/miyazaki/okayama で実際に発生)。③既存 slug の title 変更は**公開 CI を落とさない**。`resolveArticleBackgroundSource` は git の jpg を読み prompt hash を**その場で再計算**するだけで、保存済み hash と照合しない (照合は `ingest-article` 時のみ)。fatal になるのは「記事固有背景の jpg が無い」新規 slug だけ。④push トリガーの publish は contents/blog の未公開ドラフトを全部 reconcile するので、他セッションの背景なし記事があると Fatal で自分の分も公開されない。**失敗したら `gh workflow run blog-auto-publish.yml -f slugs=…` で明示 dispatch すれば通る** (実際に 2 回踏んで 2 回とも dispatch で回復)。⑤critic の指摘は「倍率・指数の誤り」が最頻。次点は「`rank` フィールドを『品目中 N 位』と誤読」「指数の高低の向き (100 基準) を逆に書く」「図だけ直して本文が旧値」。writer/critic の prompt に json 突合と SVG grep を明示すると 1 巡で収束する。⑥Agent tool の同時 16 体は sonnet で 429 (server rate limit) を誘発する。12〜13 体に抑え、429 が出た分だけ数分後に fresh 起動する。
- **note 展開 (2026-09-06 完了)**: 56 本を draft で登録済 (県別47 = `a-kakei-*` / 論点8 = `b-kakei-*` /
  有料データセット1 = `d-kakei-category-dataset` ¥2,980 → **2026-12-04 に有料記事の整理で削除済み**)。マガジン `s47-kakei-reading`「家計調査の読み方」を新設 (有料記事の削除後は無料記事のみ)。
  **切り口を分けるのが肝**: サイトの `<pref>-food-culture` は食料品目の数量×価格、note は家計全体の十大費目。
  note は全文重複禁止なので同じ切り口で出さない (実測: サイト側の語「数量指数/価格指数/単価」は note 本文 0 件)。
  既存 note に家計調査系が 15 本あり「690品目でわかる消費グセ」等と重複しうるので、新規は未掲載の論点だけにした。
- **十大費目の metric 9 件を新設 (2026-09-06)**: 食料と消費支出合計は既存だったが残り 9 費目が無く、
  そのため `generate-kakei-charts` skill は**読む側だけ実装され producer が無く**、a-kakei 記事が 1 本も無かった。
  producer = `.claude/scripts/note/build-kakei-note-chart-data.mjs` (辞書 2 つに依存: kakei-item-titles / kakei-capital-cities)。
  **検算**: 十大費目の合計 = 消費支出合計 が 47/47 県で誤差 1 円以内。費目取り違えと二重計上の検出に使える。
  県庁所在市名の一覧は SSOT が無く、公開済み食卓記事の H2 から抽出して辞書化した。
- **R2 反映の落とし穴 (2026-09-06)**: 手元に R2 書き込み鍵が無い場合、`data-refresh.yml` の
  **workflow_dispatch は main を checkout する**ので develop の新 metric を見つけられない。
  develop を見るのは push トリガー (`data/data-refresh-requests.json`) の経路だけ。
  さらに派生生成は KSJ 権利 guard で恒常的に停止中 (backlog `GIS-COMMERCIAL-LICENSE-BOUNDARY-01` に実測を記載)。
  app/stats への metric 反映自体は guard 前に完了するので、値だけ欲しいなら止まらない。
- **note 56 本を実公開した (2026-09-06 完了)**: 県別47 + 論点8 + 有料1 (¥2,980)。全件 HTTP 200・
  ハッシュタグ 99 個・図が段落の切れ目にあることを実測。マガジン `s47-kakei-reading`。
  **投稿で踏んだ罠 4 つ**:
  ① `browser-use` の daemon を記事ごとに kill/再起動すると `about:blank` に落ちて連続失敗する。
     **1 セッション通しで実行**する (これが 8 本連続失敗の主因だった)。
  ② 画像挿入の `BU keys Home` は**視覚上の行頭** (折り返し行の先頭) へ飛ぶ。長い段落だと文の途中で
     改行が入り、図が文章を分断する (公開 56 本中 47 本で発生)。Range で段落ノード先頭へ置く。
     ただし**是正は公開 API の本文 HTML を組み直して PUT する方が安全** (エディタ経由だと同じ経路で再発)。
  ③ **Chrome Profile 5 は他セッションと共有**。前セッションが無関係な記事の公開画面を開いたまま
     残していたことがあり、確認せず確定すると誤記事を公開する。開始前に必ず開いている画面を確認する。
  ④ 分断の判定を「図の直前が句点で終わるか」にすると**閉じ括弧で終わる文中の切れ目を見逃す**
     (「清掃代（2.24倍）」+図+「やベッド…」)。原稿の図の直前行と突き合わせるのが正しい。
  **並行 Codex との競合**: 実行中に共有スクリプトを書き換えられ、構文エラー版を踏んだ。
  投稿は 1 者だけが行う。カタログ・マガジン名も同時編集されるので commit は明示パスで分ける。
- **NFC/NFD 罠**: macOS は日本語ファイル名を NFD で返すことがあるため、manifest との照合は `normalizeRelative` で NFC に揃える
  (2026-09-05 に bsdtar 展開で「missing / unexpected」が同名で出た。tar は廃止したが照合の正規化は残している)。
- 関連: [[project_docs_reorg_todo_handoffs]]
