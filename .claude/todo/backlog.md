---
title: バックログ (タスクマスタ)
type: backlog
status: active
updated: 2026-11-01
---

# バックログ (タスクマスタ)

> **役割**: 優先度・時期を問わず「未完了タスクの全量」を保持するマスタ。カード構文・タグ語彙の
> 正典は `.claude/rules/todo-standards.md` (doboku-note と統一の v3-unified スキーマ)。
> **完了したカードはセクションごと削除する** (記録は git 履歴。完了サマリを本ファイルに書かない)。
> stats47 では backlog-loop (CI 日次) が処理するため **ID (`### [ID] タイトル`) を必ず付ける**。
> 行削除は gate 証拠が ledger に要る (`.claude/rules/backlog-loop.md`)。

各カードは `### [ID] タスク名` の直下に `タグ:` 行を置く (機械読取り):

```
タグ: [カテゴリ] [種類:X] [実行:X] [検証:cmd] [起票:YYYY-MM-DD] [期日:YYYY-MM-DD] [進行中]
```

## 🔴 高 — 今月中に着手したい

並び順が着手順。上限 10 枚 (DG081)。2026-11-01 の月次計画で 13 枚 → 8 枚に整理した後、同日のオーナー判断で Gemini 無料枠の復旧を追加し、子育ての2枚を 🟡 へ移し、家計調査の1枚を 🔴 に上げて 8 枚。サイト重点は家計調査へ変更、商品重点は製造品出荷額を維持。10 月の重点の残り・30 日超の未着手・維持領域のカードは 🟡 へ送った。


### [MUNI-PREF-RANKING-WAVES-01] 県名×市区町村ランキングを約 100 指標ずつ段階で出し、4 週ごとの判定で 561 指標まで進める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:npm run muni:pref-waves] [起票:2026-12-08] [期日:2027-01-09] [領域:サイト]

- **決定 (2026-12-08 オーナー)**: 条件を満たす 561 指標 × 47 県を一度に出さず、段階で出す。各段階は、表示の多い上位 10 指標に市区町村の解説を付けてから出し、出してから 4 週後に伸びを確かめて次へ進む。
- **台帳と判定**: 段階と順番待ちは `data/municipalities/catalog/prefecture-ranking.json` (`waves`・`queue`)。状況と次の一手は `npm run muni:pref-waves` が出し、毎週の監査 (`npm run weekly:audits` の municipality-pref-waves) に載る。判定の約束は `packages/ops/src/ranking/municipality-prefecture-waves.mjs` の冒頭。
- **今の段階**: pilot (10 指標) と wave-1 (90 指標・4,230 ページ。解説 10 指標) を 2026-12-08 に本番へ出した (オーナー指示)。次は 3 の判定で、監査が 2027-01-04 以降の週の写しで `expand` か `stop` を出す。
- **解説を書くときの注意**: 別の指標のランキングを案内するときは、市区町村で公開中か (`KNOWN_MUNICIPALITY_RANKING_KEYS`) を確かめる (監査はこれを見ない)。
- **次 (実行順)**:
  1. wave-1 の解説 10 指標を書く (週 5 指標を目安)。手順は `.claude/rules/ranking-content-standards.md`「市区町村の解説」: 事実を見て `data/municipalities/ai-content/<key>.json` を書き、`generate-municipality-ranking.ts` で `"aiContent": "written"` を確かめ、ranking-content-critic が PASS したら develop へ。
  2. 監査が wave-1 を `ready` と出したら、台帳の wave-1 を `status: "released"` にし `releasedAt` を入れて、本番反映の承認を取る [待ち:承認]。`releasedAt` は本番に出た日に直す。
  3. 出した日から 4 週後の週の写しで監査が `expand` か `stop` を出す。`expand` なら監査が出す順番待ちの先頭 100 指標で wave-2 を作り (上位 10 指標を解説の対象にする)、1 に戻る。`stop` なら次へ進まず、その段階を sitemap から外すかをオーナーが決める。
- **停止条件**: 監査が `stop` を出したら次の段階を作らない。解説が決定から 21 日を過ぎても揃わなければ監査が ⚠ を出すので、週次レビューで原因 (書く枠が無い・critic が通らない) を課題に書く。
- **禁止**: 解説が揃う前に予定の段階を released にしない。判定前の段階に次の段階を重ねない (効果が分けられなくなる)。
- **完了条件**: 順番待ちが 0 になり全段階が released になるか、`stop` の判定でオーナーが打ち切りを決めた。

### [AI-CONTENT-MISSING-01] 解説の無い都道府県ランキング 454 件に解説を付ける
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [検証:node .claude/scripts/ai-content/build-ai-content-queue.mjs] [起票:2026-12-03] [領域:データ]

- **証拠 (2026-12-03)**: 是正キュー (`data/ai-content/remediation/LATEST.md`) の `missing` は 11-17 の 445 件から 12-01 の 454 件へと、2 週間減っていない。原因は、日次の Gemini 生成が 1 日 3 件 (通過 0〜3 件) と少ないこと、候補が「全国平均」の監査で落ち続けていたこと、`--next` が表示回数の順で年が古いだけのページを先に並べていたこと。
- **済み (d8b9ed440)**: 生成の直後に「全国平均」を呼び名へ置き換える処理を足し、`--next` で `missing` を先に並べるようにした。
- **済み (2026-12-03)**: 手動の 10 件の run (46972772454) は 7 件が通って公開、落ちた 3 件は Gemini の HTTP 503 で、`quota_failures` 0・費用 $0。日次の既定を 3 件から 10 件に上げた。定型文の生成経路はオーナー判断で削除した。
- **2026-12-03 (86b7ec639)**: 毎朝の生成を Mac の日次タスクの段 `ai-content` (`scripts/scheduled/ai-content-daily.sh`) へ移し、Claude のスケジュール済みタスク `stats47-daily` (毎朝 09:05) が起こす形にした。この Mac の launchd の日次タスクは外した。CI の定期実行の削除が効くのは main への反映後で、それまでは CI も 1 日 3 件で動く。
- **2026-12-07**: Claude の一括生成 (`run-claude-batch.sh`、35 件ずつ) で作り直し待ちの全件を作り始めた。オーナー判断で毎朝の段 `ai-content` を日次タスクから外し、以後はデータ更新とランキング公開のときだけ作る。
- **オーナーの作業**: `/Users/mini/stats47/.env.local` に `GEMINI_API_KEY` (無料枠の Google AI Studio の鍵) を置く。12-03 の試運転は鍵が無く生成 0 件で止まった。MacBook 側でも `bash scripts/scheduled/daily-task.sh uninstall` を 1 回実行する。
- **次**: 一括生成の終了後に、送り箱 `data/ai-content-staging/` を 35 件ずつの commit で順に push して公開する (push はオーナーの承認後)。落ちた key は理由を見て作り直す。
- **完了条件**: `build-ai-content-queue.mjs` の `missing` が 0 件。
- **観測 (2026-12-07)**: 是正キューの 2,624 件のうち 118 件はページ台帳で未公開の指標で、是正待ち 1,166 件にも未公開の指標が 4 件ある。未公開の指標をキューに入れるのが意図どおりかを確かめ、意図でなければ対象から外す。

## 🟡 中 — 2〜3ヶ月以内

### [CULTURE-RANKINGS-01] 文化・観光の都道府県ランキング (文化財・温泉・寺社) を出し、需要の高いものを記事と画像にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-12-12] [領域:サイト]

- **決定 (2026-12-12 オーナー)**: 「展開できるものは全部展開し、需要を考えてブログと画像まで作る」。
- **採るもの**: 文化庁の指定件数 Excel (国宝・重要文化財・登録有形文化財・重伝建・史跡名勝天然記念物。2026-12-01 現在)、環境省「温泉利用状況」(温泉地数・源泉数・湧出量・宿泊利用人員。平成10〜令和6年度)、文化庁「宗教年鑑」(神社・寺院・教会の宗教法人数。令和6年末)。台帳は `data/open-data/catalog/datasets.json` の `bunka-cultural-property-counts-by-prefecture`・`env-onsen-usage-by-prefecture`・`bunka-shukyo-nenkan-by-prefecture`。
- **需要の根拠**: Google の検索候補に「国宝 都道府県 ランキング」「世界遺産 都道府県 ランキング」「神社の数 都道府県 ランキング」「寺の数 都道府県 ランキング」「温泉 源泉数 ランキング」「伝統工芸品 都道府県ランキング」が出る (2026-12-12。量は未計測)。
- **保留と理由**: 伝統的工芸品 (経産省の一覧 xlsx が curl に 403。取得手段を決める)、清酒の製造場数 (国税庁のサイトが 12-09 から停止中。復旧後に一次資料を探す)、世界遺産・日本遺産 (県別の表が無く件数が少ない。複数県の数え方を決める)、重要無形文化財の保持者など (需要が不明)。
- **次**: 指標の取り込み → localhost で確認 → 需要の高い 2〜3 本を記事と図にする → 本番の反映はオーナーの承認。
- **完了条件**: 採った指標が本番の `/ranking/<key>` で 200 を返し、記事が公開され、28 日後の検索の表示を読む行が improvements.md にある。
- **2026-12-12 の取り込み結果**: 12 指標 (`national-treasure-count`・`important-cultural-property-count`・`registered-tangible-cultural-property-building-count`・`traditional-building-preservation-district-count`・`historic-site-scenic-natural-monument-count`・`onsen-{spring-area-count,source-count,flow-rate,annual-overnight-guest-count}`・`shrine-count`・`temple-count`・`church-count`) を作り、R2 の app/stats と app/ranking に新しいキーで置いた (既存キーは無変更)。localhost で 12 件とも 200・47 県。既知キーを手で作り直した (2,507 → 2,549。ほかに有効で item.json のあった 30 件が入った)。未 commit。
- **残り**: (a) 本番の反映 (commit → リリース → sync-snapshots の ranking-items と sync-ranking-keys で all.json・サイトマップ) (b) 非公開 R2 の原本保存 (`open-data-source-archive`) をしないと CI の `external-metric-ingest` の culture-tourism は動かない (c) 人口・面積あたりの見方 (`normalizationOptions`) は未設定 (d) 宗教年鑑の過去の年版 (平成7年版〜) で神社・寺の時系列を作れるか (e) 温泉の 1998・1999・2002 年度は表の食い違いで外した (f) 寺院・教会の単位が「か所」で神社は「社」。そろえるか決める。
- **記事 (2026-12-12)**: `contents/blog/national-treasure-important-cultural-property-prefecture/` を下書き (`published: false`、未 commit)。残り: (g) 東京が国宝 1 位の理由 (建造物か美術工芸品か) を元の xlsx の内訳で確かめる (h) 図の生成で、同点の県を丸めて下位 5 に 3 県しか出ない・`--with-map` が `--data-name` に追従しない (`generate-article-charts.ts`) (i) `article-factual-check.mjs` が記事内の別指標の値を主指標と照合して誤警告を出す (j) タグの台帳 `data/content/tags.json` に国宝・重要文化財・文化財が無い (k) 神社・寺と温泉の記事。
- **(l) レビューの記録 (2026-12-12)**: 国宝の記事の review.md (REVISE) を台帳 `data/blog/critic-findings/2026-12-12.jsonl` に入れる `record-critic-findings.mjs` は、レビュー役の実行が権限の確認で止まり未記録。オーナーが `node .claude/scripts/blog/record-critic-findings.mjs contents/blog/national-treasure-important-cultural-property-prefecture` を実行する。レビューの指摘のうち基準日・図の同点・仮説の記法・因果の文は本文で直した。ほかの指摘 (美術工芸品と建造物で基準日が違う指標は、記事に渡す定義に基準日の違いを出す。同点が下位 5 の境界をまたぐ図は同点の県を全部入れるか注記を出す) は (h) と同じ図の生成側の課題。
- **(m) 神社と寺の記事 (2026-12-12)**: `contents/blog/shrine-temple-count-prefecture/` を下書き (`published: false`)。人口10万人あたりの値は R2 に指標が無く本文の計算だけで、図にできない (`fetch-ranking-data-r2.mjs` に派生値の図の手順が無い)。人口あたりの見方は (c) の `normalizationOptions` を足せば R2 にでき、図も作れる。タグの台帳に神社・寺・宗教が無い点は (j) と同じ。
- **(n) 神社と寺の記事のレビュー (2026-12-12)**: REVISE (BLOCK 2・MAJOR 2) を本文で直した (内部記法・沖縄を除いた倍率の逆転・相関の言い過ぎ・教会の顔ぶれ)。残りの MINOR (宗教法人だけを数える注意が 3 回重なる・人口あたりの節に図が無い) は未対応。この review.md も台帳に未記録で、オーナーが `node .claude/scripts/blog/record-critic-findings.mjs contents/blog/shrine-temple-count-prefecture` を実行する。
- **(o) 温泉の記事 (2026-12-12)**: `contents/blog/onsen-source-count-prefecture/` を下書き。図の生成の課題: `generate-article-charts.ts` が手で置いた折れ線の `.source.json` を、data json に rankingKey が無いと `incomplete: true` で上書きする。`article-factual-check.mjs` は副指標の順位を主指標と照合するので、副指標の `-values.json` を data に足す手順が rules に無い ((i) と同じ原因)。SVG の見た目は未確認 (手元で描画できなかった)。
- **公開 (2026-12-13)**: 12 ランキングを PR #1347 で本番に出し、`/ranking/<key>` が 12 件とも 200・47 行。記事 3 本は R2 に公開し、本番の公開済み記事の一覧へ入れるリリースが PR #1348。(a) は完了。(l)(n) の台帳の記録はオーナー作業のまま。完了条件の 28 日後の観測は 2027-01-10 に GSC の週次 snapshot で 3 本と 12 ランキングの表示回数を読み、improvement-triage 経由で improvements.md に行を足す。
- **公開後の追加 (2026-12-13)**: (c) 湧出量を除く 11 指標に人口10万人あたり・面積100km²あたりの見方 (`normalizationOptions`) を足した。localhost で `/ranking/shrine-count?norm=per_population` が 47 行 (1 位 高知県) を返すことを確かめた。本番に出るのは次のリリースと、その後の `sync-snapshots.yml -f only=ranking-items` (R2 の item.json の作り直し) の後。効果観測の行は improvements.md の CULTURE-RANKINGS-EFFECT-01 (期日 2027-01-10)。審査の記録 (l)(n) は、再審査で BLOCK・MAJOR が 0 件で送り箱も片付いたので行わない。残るのは (b)(d)(e)(f)(g)(h)(i)(j)(o) と保留の出典。
- **(b) 原本の保存 (2026-12-13)**: 宗教年鑑・文化財の件数・温泉利用状況の 3 版を CI で非公開 R2 に保存し、台帳を archived にした (run 49074311991 / 49074599136 / 49074861660。CI の取得は手元の原本と全ファイルで大きさが一致)。残り: 取り込みの workflow (`external-metric-ingest.yml`) は main を checkout するので、main の台帳が旧い保存待ちの SHA のままだと `RestoreMismatchError` で止まる (run 49075646948)。次のリリースで develop の台帳が main に入ったら `gh workflow run external-metric-ingest.yml --ref develop -f ingest=culture-tourism -f dry_run=true` を流し、差分を見てから dry_run=false で R2 の観測値を CI 経由に置き換える。
- **(h)(i) の処置 (2026-12-13)**: (h) 上位・下位 5 の境界で同点の県が切れる図は、ランキング図の描画 (`apps/admin/lib/template-ranking-bars.ts` の `boundaryTieNote`) が小見出しに「42位は4県が同点（図は3県）」と自動で注記するようにした。公開済みの国宝の図は本文に秋田の注記があるので描き直さない。(i) 数値検査の警告は 3 本とも「要確認」で公開を止めない。中身は人口10万人あたりの値・別の年の値・別指標の値を主指標の実数と照らしたもので、照らし方を緩めると本物の誤りも見逃すため検査は変えない。直すなら、副指標の値を `data/<指標>-values.json` として記事に添え、検査がその指標名で照らす手順を `blog-data-schema.md` に書く。
  レビューは PASS (MINOR 6)。本文の 4 件 (参考数値の断り・源泉数の段差・宿泊の推移・比率の表現) は直した。推移図の副題が「年」で「年度」でなく欠測の注記も無い点は、図の作り直しで直す (未対応)。review.md の台帳への記録は 3 本とも未実行。

### [UI-FIX-SURVEY-INDEX-20261212] UI 是正: survey--index の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-SURVEY-INDEX-20261212.txt] [起票:2026-12-12] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-SURVEY-INDEX-20261212.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey--index-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|survey--index` (Claude の確認)
    - [mobile-390/high] スマホ 3 枚目の下部、「健康保険事業年報」と「国民医療費」の間: 「詳細を見る」とラベルされたリンクチップ群（集客ツールを試す・世論調査を見る・診断テストを試す等）が一覧の行の間に割り込み、区切り線もなく、リストの一部のように見える。広告なのか調査なのか分からず、一覧の流れも途切れる。 → リストの外に余白と区切りを付けて置き、広告ならPR表記を付けるか、一覧の途中への差し込みをやめる。
    - [desktop-1440/medium] デスクトップ 2〜3 枚目、「生命表」「平均余命」ほかの調査カード内: 「平均余命・平均余命・平均余命」「事業所数×3」「消費者物価指数変化率×3」「政府管掌健康保険受診金額×2」など、同じ名前の指標が並び、何が違うのか分からない。スマホ・タブレットでも同じ。 → 指標名に性別・年齢・区分などの違いを付けるか、重複を 1 件にまとめて件数表示にする。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-SURVEY-INDEX-20261212.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-TOKYO-20261212] UI 是正: other--municipalities-pref-ranking-tokyo の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-TOKYO-20261212.txt] [起票:2026-12-12] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-TOKYO-20261212.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-tokyo-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|other--municipalities-pref-ranking-tokyo` (Claude の確認)
    - [desktop-1440/medium] デスクトップ 1〜2 枚目、冒頭の要約文と「東京都の順位」の表・「全国分布」のラベル: 要約文は「1位は港区（1,781万円）」「中央値は…318万円」と万円表記だが、表は「17,808.0 千円」、分布の目盛りも「3,181.0千円」「2639千円 未満」と千円表記で、同じ値の単位がページ内で違う。 → 万円か千円のどちらかに統一する。
    - [mobile-390/low] スマホ 3 枚目、「全国分布」のヒストグラム: 棒が濃い灰色と薄い灰色に分かれているが、凡例も説明もなく、何を区別しているか分からない。 → 濃淡の意味（例：東京都の市区町村が入る階級）を凡例で示す。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-TOKYO-20261212.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-JAPAN-20261212] UI 是正: other--japan の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-JAPAN-20261212.txt] [起票:2026-12-12] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-JAPAN-20261212.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--japan-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|other--japan` (Claude の確認)
    - [mobile-390/low] スマホ 2〜4 枚目、各テーマカードの説明文: 説明文が「事業所統計は2021年6月1日、県内総…」のように文の途中で省略され、重要な注記が読めない。カードにはリンクだとわかる矢印などもない。 → 説明文は完結する短さに整え、カードに遷移できることが分かる表示を足す。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-JAPAN-20261212.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [CRITIC-PATTERN-STYLE] critic の指摘「文体・表記」が 8 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-12] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「文体・表記」(`style`) の BLOCK/MAJOR を 8 本の記事で 8 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-13 squid-consumption-quantity: 文体が混在している。
  - 2026-11-13 womens-clothing-expenditure-ranking: まとめ (L56) の「**1位は愛知県（37,303円）**、**最下位は沖縄県（15,106円）**」が gate の paren-number blocker (都道府県名の直後に値を括弧併記、2 件)。
  - 2026-12-07 voter-turnout-mayor-prefecture-gap: 冒頭の「差は60.26％」と上位の解説の「差は0.92％」は、投票率同士の引き算なので「60.26ポイント」「0.92ポイント」に直してください。
  - 2026-12-07 hobby-participation-rate-knitting-prefecture-gap: 冒頭の「その差は4％」と上位の節の「両者の差は0.2％」は、割合どうしの差なので「4.0ポイント」「0.2ポイント」に直してください。
  - 2026-12-07 nursery-waiting-children-count-prefecture-gap: 上位の節の「埼玉県を100人以上という大づかみな見方をするまでもなく、はっきり上回っています」は文が壊れており、何を比べているのか伝わりません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `style` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [MUNI-MOVERS-IN-DEF-01] 転入者数 (movers-in) の説明「外国人移動者」が値と合わない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-09] [領域:サイト]

- **証拠**: `data/metrics/movers-in.ts` は subtitle「外国人移動者」・description「転入した外国人移動者の年間人数」(社会・人口統計体系 `A5103`)。市区町村の値は 2024 年の大阪市 203,003 人・横浜市 194,028 人で、外国人だけの転入と読むと大きすぎる。2026-12-09 の市区町村解説の審査が MAJOR で止めた (解説は未作成)。
- **[仮説]** `A5103` の項目名は「転入者数（外国人移動者を含む）」で、subtitle の「を含む」が落ちた。**検証**: e-Stat の `getMetaInfo` (statsDataId `0000010101`) で `A5103` の名前を引く。
- **次**: 仮説どおりなら subtitle・description を直す (`metric-config-standards.md`。都道府県のランキングにも効く)。そのあと `generate-municipality-commentary.ts --keys movers-in` で解説を作る。
- **完了条件**: 定義が e-Stat の項目名と一致し、movers-in の解説が `aiContent: written` になる。

### [AREA-THEME-COMMENTARY-01] 都道府県×テーマの解説の試験 (3 テーマ × 47 県) を本番に出し、28 日後の判定を improvements に入れる
タグ: [SEO] [種類:改善] [実行:対話] [起票:2026-12-09] [領域:サイト]

- **証拠**: 2026-12-09 に 141 件を生成し develop に入れた (改善ログ AREA-THEME-COMMENTARY-OBS-01。試験の組み方と基準はそこ)。localhost で愛知県の製造業のページに解説とよくある質問が出ることを確認した。R2 への公開はデプロイ時の `packages/ranking/src/scripts/generate-area-theme-commentary.ts` が行うので、本番は次の main 反映から。
- **次**: オーナーの指示で main に出したら、改善ログに反映日と判定日 (28 日後) を追記し、improvement-triage で improvements.md に効果判定の行を入れてこのカードを消す。対照群 (fishery-marine・labor-wages・climate) には判定まで解説を付けない。
- **停止条件**: 判定前に残りのテーマへ広げない (対照群が消えて判定できなくなる)。
- **完了条件**: 本番の `/areas/23000/manufacturing` に「愛知県の製造業の解説」が出て、improvements.md に判定の行がある。

### [MUNI-AI-FACTS-TIES-01] 市区町村の解説の事実で、同じ順位が境目をまたぐときの「下位 100 自治体の県ごとの数」を作らない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-09] [領域:サイト]

- **証拠**: 2026-12-09 の一括生成で、審査が `high-school-students` に「0 人の 476 自治体が同じ 1266 位なので、下位 100 の県別内訳は並び順で切り出しただけ」と MAJOR を出した (書き直しで通過)。`buildMunicipalityAiFacts` (`packages/ranking/src/municipalities/municipality-ai-content.ts`) の `prefectureInBottom`/`prefectureInTop` は順位の同点を見ずに 100 件で切る。
- **次**: 境目の値が範囲の外にもある (同点が境目をまたぐ) ときは、その側の県別の数を空にし、prompt (`municipality-commentary-prompt.ts`) にその旨を渡す。既存の解説 107 件を監査し直し、通らなくなるものは書き直す。
- **停止条件**: 監査の許す数の集合が変わるので、既存の解説が黙って非公開にならないよう、変更前後で `generate-municipality-ranking.ts` の `aiContent` を全件比べる。
- **完了条件**: テストで同点の境目を固定し、全件の `aiContent: written` が変更前と同数かそれ以上。

### [BLOG-CTR-TITLE-BATCH-04] 上位表示なのに押されないブログ 5 本の題名・説明文を、検索語に合わせて直す
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [待ち:承認] [起票:2026-12-09] [期日:2026-12-12] [領域:サイト]

- **根拠**: GSC 2026-11-08〜12-05 の検索語×ページで、ブログに着地して 10 位以内・表示 100 以上・CTR 1% 未満の検索語は 101 語・26,377 表示。下の 5 本は search-growth の `ctr-opportunity` が未承認 (`data/search-growth/candidates.json`、12-05 生成)。案の言い回しは本番の本文と照らして裏付けを確かめた (2026-12-09)。
- **外したもの**: 中2男子身長 (承認済みで測定中)・高校2年男子身長と道の駅 (10〜11 月に題名を変え、12-07 の観測で主因は検索の意図のずれとされた)・暑さの 2 本 (候補の表示は 10 月下旬の 1 週間だけの跳ねで、11 月以降は週 100 前後)。

| 記事 | 28 日 表示 / クリック / 順位 | 主な検索語 | 直し案の題名 | 理由 |
|---|---|---|---|---|
| rice-harvest-volume-prefecture-gap | 759 / 4 / 6.7 | 北陸で稲作が盛んな理由 (88) | 北陸・東北で稲作が盛んな理由｜雪解け水と平野、収量1位は新潟ではない | 検索語は北陸が中心で、今の題名は東北が先 |
| manufacturing-aichi-dominance | 825 / 5 / 7.8 | 工業地帯 ランキング (175) | 工業地帯ランキング2023｜出荷額で見る中京・阪神・京浜の順位と、県別1位の愛知 | 上位の検索語がすべて「工業地帯」 |
| municipality-count-prefecture-gap | 1,187 / 0 / 9.8 | 市町村の数が少ない都道府県はどこ (79) | 市町村数が最も多い県・少ない県はどこ｜北海道179と富山15、約12倍の差の読み方 | 問いの形の検索語に題名で答える |
| bonito-catch-prefecture | 1,495 / 24 / 5.6 | カツオ 漁獲量 ランキング (273)・水揚げ量ランキング (148) | カツオ漁獲量ランキング2023｜静岡が1位、宮城は水揚げ日本一と言われるのになぜ2位？ | 本文の論点 (二つの日本一) を「水揚げ」の検索語に合わせる |
| public-bath-count-per-100k-prefecture-gap | 1,802 / 2 / 8.5 | 銭湯が多い県 (178)・銭湯の数が人口比で最も多い県 (169) | 銭湯が多い県はどこ｜人口10万人当たりで見る一般公衆浴場ランキング2023年度 | 検索語は「銭湯」、題名は「一般公衆浴場」 |

- **次 (実行順)**: ① 12-12 の週次レビューで、どれを採るかをオーナーが決める ② search-growth の枠 (週 2 件・WIP 5 件) で `npm run search-growth:approve -- --candidate ctr-opportunity::/blog/<slug>` ③ 記事の frontmatter の `seoTitle`・`description` を変えて R2 へ ④ ブログは build 時に prerender されるので、次のデプロイで本番に出る (`nextjs-ssg-preservation.md`)。
- **停止条件**: 一度に全部を変えない (効果を分けて測れなくなる)。本文に無い事実を題名に書かない。
- **完了条件**: 採った記事の題名が本番に出て、変更日が search-growth の台帳にあり、採らなかった記事は理由付きで dismiss されている。

### [RANKING-PREF-LEVEL-GAP-01] 市区町村だけの指標 538 件に都道府県ランキングを作る
タグ: [指標拡充] [種類:不具合] [実行:対話] [検証:node .claude/scripts/estat/check-ssds-level-coverage.mjs --summary] [起票:2026-12-08] [領域:データ]

- **証拠 (2026-12-08)**: 2026-10-22 のコミット 73219e0f8 が社会・人口統計体系の市区町村の表だけを出典に指標を作ったため、同じ項目が都道府県の表にあるのに都道府県ランキングが無い指標が 538 件ある (`node .claude/scripts/estat/check-ssds-level-coverage.mjs --list`)。うち 13 件は都道府県の同じ項目を別の指標がすでに使っており、統合の対象。5 項目を e-Stat から引いて 47 都道府県の値が返ることを確かめた。
- **済み (2026-12-08)**: 両方の表の項目の対応表 `data/estat/ssds-level-links.json` (878 件) を週次の候補の列挙が作る。新しい取りこぼしは PR の検査とコミット前の検査 (`npm run estat:ssds-level:check`) が止める。拡充の順番待ちは該当の 525 件を先頭に並べ (`build-expansion-queue.mjs --next`、`cityMetricKey` が直す指標)、週次の監査が残りの件数と順番待ちの停滞を出す。
- **済み (2026-12-08・試行 30 件)**: 市区町村のページの表示回数が多い 30 件の出典を都道府県の表にし、市区町村の出典は `citySource` で元の表・項目のまま明示した (市区町村の値は変わらない)。e-Stat の API で 30 件とも同じ県の重複 0・定義の最新年まで 47 県がそろうことを確かめ、公開中の市区町村の値の県ごとの合計と比べて同じ項目であることを確かめた (比の中央値 1.000。ずれは政令指定都市の市と区の二重計上・調べていない町村・秘匿で説明がつく)。基準は 508 件。`projected-population-2050-city` は都道府県の `projected-population-2050` (別の推計) と同じ内容なので外した。
- **次 (試行の反映)**: main に入ると `deploy-workers.yml` の `ingest-changed-metrics` が 30 件を取り込み、都道府県の値 `app/stats/<key>/values.json` を新しく書く。市区町村の `cities.json` も取り込みの記録 (configHash) が変わるので書き直される (値は同じ表・項目)。公開 (ランキングの項目・KNOWN・sitemap の作り直しとデプロイ) はオーナーの承認後。手元の `npm run data:check` は、社会・人口統計体系の表が非公開 R2 の写しから読む経路のため、R2 の認証の無い Mac では全件 `R2 authentication unavailable` で止まる (2026-12-08 観測。再現: `npm run data:check -- --metric retail-annual-sales`)。
- **年**: 都道府県の表は多くの指標で今の `years` (市区町村の範囲) より古い年まで 47 県がそろう (例: 地方税 1975〜、小売業年間商品販売額は 2023 年まで)。今回は市区町村の値を変えないため `years` を据え置いた。週次の `sync:estat-years` が都道府県の台帳から足す。
- **やり方**: 新しい指標を作らず、既存の指標の出典を都道府県の表の項目に替えて `entities` を `["prefecture", "city"]` にする (市区町村の値は `packages/data-configs/src/ingest/city-source.ts` が同じ項目名で引く)。取り込みは `data-ingester`、公開は `ranking-publisher`。直したら `check-ssds-level-coverage.mjs --shrink` で基準を縮める。
- **未確認**: 市町村財政の一部 (歳出決算総額・自主財源額) で、都道府県の表の値が市区町村の単純な合計より 3〜7% 小さい理由 (市町村間の重複を除いた純計か)。e-Stat の定義ページで確かめ、ページの注記 (`note`) に書くかを決める。キー名の末尾が `-city` / `-municipal` の指標は、都道府県のランキングの URL にもその名前が残る。
- **オーナーの判断待ち**: 表示回数の多い 30 件で試してから広げるか、538 件を一度に直すか。公開は承認後。
- **完了条件**: `check-ssds-level-coverage.mjs --summary` が 0 件 (都道府県版を出さないと決めた指標は、理由を付けて対象から外す仕組みを足してから外す)。

### [ADSENSE-AUTOADS-TOP-CLS-01] スマホで自動広告がページの最上部に後から差し込まれ、本文が 432px 下がる (CLS 0.44)
タグ: [収益化] [種類:不具合] [実行:対話] [起票:2026-12-06] [領域:広告] [待ち:ログイン]

- **観測 (2026-12-06・本番 `/about`・幅 412px・CPU 4 倍・Slow 4G)**: 読み込みから 6.5 秒後に、AdSense の自動広告 (`div.google-auto-placed` の中の `ins.adsbygoogle`・412×412) が見出しの上に入り、h1 が y=100 から y=532 へ下がる。このずれ 1 回で CLS 0.4415。週次の PSI (`data/psi/history.csv`) のスマホは 11-06 まで 0.000〜0.030、11-13 から 19 ページすべてで 0.1 超 (12-04 は 0.15〜0.47)。CLS の目安は 0.1 未満 (https://web.dev/articles/cls 2026-12-06 閲覧)。実利用者の値 (CrUX) は記録が無く未確認。
- **再現**: chrome-devtools でスマホの画面と UA にして `https://stats47.jp/about` を開き、14 秒待って `PerformanceObserver` の `layout-shift` (buffered) の sources を読む。
- **収益との関係**: スマホの広告収益は 1,000 PV あたり ¥160 のうち ¥142 が自動広告 (`ADSENSE-DESKTOP-AUTOADS-01` の W47 の数字)。自動広告を全部止める案は採らない。
- **オーナー決定 (2026-12-06)**: (A) 自動広告の「除外エリア」でページの最上部 (見出しより上) を外す。アンカー広告と本文の中の自動広告は残す。
- **止まっている理由 (2026-12-06)**: 内部ブラウザにログイン中の 2 つの Google アカウント (uruhayato373・doboku-note) は `pub-9055416085403520` に権限が無く、stats47 専用のアカウントは未ログイン。オーナーが内部ブラウザで stats47 のアカウントにログインするか、自分で設定する (広告 → サイトごと → stats47.jp の編集 → スマホのプレビュー → 除外エリア → 最上部を囲む → サイトに適用)。
- **完了条件**: 設定を変えた後、同じ手順で `/about`・`/ranking/total-population`・`/blog/telework-gap-tokyo-6x` のスマホの CLS が 0.1 未満になり、次の週次の PSI で 0.1 超が 19 ページ中 0 になる。AdSense の週次の記録でスマホの 1,000 PV あたりの収益の変化を `improvements.md` の施策として観測する (improvement-triage へ引き渡す)。
- **停止条件**: 管理画面の設定はオーナーが変える。コードで自動広告の要素を隠さない (AdSense の規約に触れるおそれがある)。

### [UI-FIX-THEME-20261206] UI 是正: theme の週次 UI 検査の指摘 3 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-THEME-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-THEME-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/theme-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/themes/population-dynamics|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
  - `machine|https://stats47.jp/themes|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
  - `machine|https://stats47.jp/themes|mobile_page_height` — mobile_page_height = 21438 (閾値 <= 19900)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-THEME-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-SURVEY-20261206] UI 是正: survey の週次 UI 検査の指摘 3 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-SURVEY-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-SURVEY-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/survey-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/survey/census|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/survey|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
  - `machine|https://stats47.jp/survey|mobile_page_height` — mobile_page_height = 19063 (閾値 <= 18000)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-SURVEY-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-RANKING-KAKEI-CITY-20261206] UI 是正: ranking--kakei-city の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-RANKING-KAKEI-CITY-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-RANKING-KAKEI-CITY-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking--kakei-city-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|ranking--kakei-city` (Claude の確認)
    - [desktop-1440/medium] デスクトップ 1〜2 枚目、右レールと本文中の「詳細を見る」の青い見出しの枠: 納豆の支出ランキングの中に、「経済学の本を探す」「地図を見る」「統計ソフトを試す」「朝食セット探す」「和食店を探す」「税理士を探す」が並ぶ。内容と関係が薄く、「詳細を見る」という見出しのせいで、ページ内の詳細ナビに見える。ranking の総人口ページでも「stats」「統計」「データ管理を比較」という意味の分からない項目が出ている。 → 広告枠なら「広告」「PR」と明示し、見出しを「詳細を見る」以外にする。意味の分からない短い項目は出さない。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-RANKING-KAKEI-CITY-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-RANKING-20261206] UI 是正: ranking の週次 UI 検査の指摘 6 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-RANKING-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-RANKING-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/ranking-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|ranking` (Claude の確認)
    - [mobile-390/high] モバイル 1 枚目、「都道府県別ランキング」見出しの右下にある「47都道府県」「市区町村」の切替ボタン（タブレット 1 枚目も同じ）: 画面に出ている表は都道府県ランキングなのに、青く塗られているのは「市区町村」の側で、「47都道府県」は白抜きである。青が選択中の意味に読めるので、どちらを見ているのか誤解する。 → 現在表示中の側を塗りつぶすか、別ページへ移動するリンクなら選択状態と違う見た目（文字リンクなど）にする。
    - [tablet-768/low] タブレット 3 枚目、「データ出典」の下から 3 枚目の下端まで: 出典の下に約 300px の空白が続き、その先は何も見えない。読み込みに失敗したか、ページが終わったのか分からない。 → 遅延表示のセクションに最小の高さかスケルトンを置き、空白のままにしない。
    - 経緯: 修正の本番反映後も 2026-12-06 の週次で再検出 (前回: ChartPanel の見出しを、操作があり説明が無いときは折り返す横並び (flex-wrap) にし、入りきらない年の選択を次の行の右へ回す。題名を語の途中で折らない。ChartPanel.test に回帰テスト。見た目は手元で未確認 (dev サーバー不使用))
  - `machine|https://stats47.jp/ranking/population-growth-rate|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-11-21 の週次で再検出)
  - `machine|https://stats47.jp/ranking/population-growth-rate|clipped_text` — clipped_text = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/ranking/population-growth-rate|mobile_page_height` — mobile_page_height = 10353 (閾値 <= 7000)
    - 経緯: 再発 (2026-11-21 の週次で再検出)
  - `machine|https://stats47.jp/ranking|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|ranking|unit_symbol_mixing` — unit_symbol_mixing: 1 URL (最大 1、閾値 <= 0)。例: https://stats47.jp/ranking/main-road-paving-rate
    - 経緯: 再発 (2026-12-06 の週次で再検出)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-RANKING-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-PREFECTURE-LIST-20261206] UI 是正: prefecture-list の週次 UI 検査の指摘 2 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-PREFECTURE-LIST-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-PREFECTURE-LIST-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-list-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/areas|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/areas|mobile_page_height` — mobile_page_height = 3048 (閾値 <= 2600)
    - 経緯: 修正の本番反映後も 2026-12-06 の週次で再検出 (前回: 地図の下の都道府県一覧 (AreaDirectoryList の comfortable) を一覧の幅 320px 以上で 2 列から 3 列にした (26 行 → 19 行、1 行 50px で約 350px 縮む見込み = 2906 → 約 2556)。描いた高さの実測は未確認で、週次の監査が確かめる)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-PREFECTURE-LIST-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-PREFECTURE-DETAIL-20261206] UI 是正: prefecture-detail の週次 UI 検査の指摘 3 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-PREFECTURE-DETAIL-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-PREFECTURE-DETAIL-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/prefecture-detail-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/areas/13000/population-dynamics|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/areas/13000|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/areas/47000|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-PREFECTURE-DETAIL-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-SEARCH-20261206] UI 是正: other--search の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-SEARCH-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-SEARCH-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--search-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|other--search` (Claude の確認)
    - [mobile-390/medium] モバイル 2 枚目の中ほど、検索結果の間に挟まる「詳細を見る」の枠（タブレット 2 枚目、デスクトップ 2 枚目も同様）: 検索結果の行と同じ幅の枠が結果の途中に入り、「地図を見る」「製造業」「旅行を計画する」が検索結果の一部に見える。検索語の「人口」とも関係が薄い。 → 広告枠と分かる表示にして、結果リストの外（末尾や右サイド）に出す。
    - [mobile-390/low] モバイル 1〜3 枚目、「人口集中地区人口密度」「総人口」「外国人人口」の結果行: 同じ題名の結果が複数あり、区別は「ランキング」「市区町村ランキング」のタグと小さな副題だけである。「外国人人口」は 3 件が並び、副題の違いが目立たず、どれを開くか迷う。 → 題名に対象（都道府県／市区町村、国籍など）を含めるか、副題を目立つ位置に出す。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-SEARCH-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-MUNICIPALITIES-THEME-20261206] UI 是正: other--municipalities-theme の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-THEME-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-THEME-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-theme-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|other--municipalities-theme` (Claude の確認)
    - [desktop-1440/low] デスクトップ 1 枚目、各カードの分布グラフ（「65歳以上人口割合」など）: カードの幅が広いのにグラフは中央の約 240px だけで、両端の目盛り「20% 未満」「52% 以上」がグラフから大きく離れて浮いている。目盛りがどの端に対応するのか分かりにくい。 → グラフをカード幅いっぱいに広げるか、目盛りをグラフの端に寄せる。
    - 経緯: 修正の本番反映後も 2026-12-06 の週次で再検出 (前回: 市区町村テーマの指標カードの分布の棒 (MiniDistributionBars) の下に横軸の最小・最大を単位つきで添えた (裾を畳んだビンは「未満」「以上」)。端の値の書式はランキングのヒストグラムと共通の distribution-edge-labels)
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-THEME-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-20261206] UI 是正: other--municipalities-pref-ranking の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other--municipalities-pref-ranking-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|other--municipalities-pref-ranking` (Claude の確認)
    - [mobile-390/medium] モバイル 1〜3 枚目の本文と「愛知県の順位」の表、「全国分布」のグラフ（タブレット、デスクトップにも同じ表記）: 本文は「20.5兆円」「3,132億円」と書いているのに、表は「20,527,151 百万円」、グラフは「中央値 50,970百万円」「167万百万円 以上」と書いている。同じ値が別の単位で出ているため、大きさがつかみにくく、「万百万円」は読めない。 → 表・グラフも兆円・億円など本文と同じ単位にそろえるか、本文に百万円の換算を併記する。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-MUNICIPALITIES-PREF-RANKING-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-OTHER-20261206] UI 是正: other の週次 UI 検査の指摘 10 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-OTHER-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-OTHER-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/other-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/about|a11y_violations` — a11y_violations = 5 (閾値 <= 0)
  - `machine|https://stats47.jp/japan/education-culture|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/japan/education-culture|clipped_text` — clipped_text = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/municipalities/ranking/junior-high-school-count|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/municipalities/ranking/manufacturing-shipment-amount/23000|clipped_text` — clipped_text = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/municipalities/ranking/per-taxpayer-income/13000|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/privacy|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
  - `machine|https://stats47.jp/products|a11y_violations` — a11y_violations = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/search?q=%E4%BA%BA%E5%8F%A3|a11y_violations` — a11y_violations = 5 (閾値 <= 0)
  - `machine|https://stats47.jp/search?q=%E4%BA%BA%E5%8F%A3|mobile_page_height` — mobile_page_height = 99097 (閾値 <= 8800)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-OTHER-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-MUNICIPALITY-20261206] UI 是正: municipality の週次 UI 検査の指摘 3 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-MUNICIPALITY-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-MUNICIPALITY-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/municipality-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|municipality` (Claude の確認)
    - [mobile-390/medium] モバイル 3〜4 枚目、「人口と世帯」「年齢構成」「世帯構成」の各表の右端: 表が画面幅に収まらず、「全国」列が「全」「/1,」で切れて順位が読めない。横にスクロールできることを示す手がかりがない。 → モバイルでは「全国」列を折り返すか、列を減らすか、スクロールできることが分かる表示（影や矢印）を付ける。
    - [desktop-1440/low] デスクトップ 2 枚目の上部、「千代田区が都内で上位」の表の下から「分野別のデータ」の見出しまで（タブレット 1 枚目の下側にも余白）: 表の下に、約 300px の何も表示されない空白があり、ページが途切れたように見える。 → 遅延表示の部分に最小の高さを持たせるか、空白を詰める。
    - 経緯: 修正の本番反映後も 2026-12-06 の週次で再検出 (前回: 65歳以上人口割合の年は e21739f37c (SSDS-YEARFORMAT-SOURCE-01) で elderly-population-ratio を yearFormat calendar にした後の再取り込みで直っている。2026-11-24 に公開 R2 の app/stats/elderly-population-ratio/cities.json と app/areas/13000/cities/13101/databook.json が「2020年」であることを確認。指摘の観測 (10-31) は直す前)
  - `machine|https://stats47.jp/areas/01000/cities/01100|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/areas/01000/cities/01100|mobile_page_height` — mobile_page_height = 22139 (閾値 <= 1700)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-MUNICIPALITY-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-HOME-20261206] UI 是正: home の週次 UI 検査の指摘 2 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-HOME-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-HOME-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/home-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/|mobile_page_height` — mobile_page_height = 4483 (閾値 <= 4300)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-HOME-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-GEO-ANALYSIS-20261206] UI 是正: geo-analysis の週次 UI 検査の指摘 5 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-GEO-ANALYSIS-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-GEO-ANALYSIS-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/geo-analysis-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/geo/compare|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
  - `machine|https://stats47.jp/geo/population-flood-risk/15/overlap|a11y_violations` — a11y_violations = 2 (閾値 <= 0)
    - 経緯: 再発 (2026-12-06 の週次で再検出)
  - `machine|https://stats47.jp/geo/population-land-price|a11y_violations` — a11y_violations = 2 (閾値 <= 0)
  - `machine|https://stats47.jp/geo/population-land-price|mobile_page_height` — mobile_page_height = 9177 (閾値 <= 8900)
  - `machine|https://stats47.jp/geo|a11y_violations` — a11y_violations = 1 (閾値 <= 0)
    - 経緯: 修正の本番反映後も 2026-11-14 の週次で再検出 (前回: 本文の補足文字 (muted-foreground) の地 #f5f5f5 への比が 4.34 だったのをトークンで 4.5 以上へ。手元の代表 7 ページ・2 幅で axe の重大違反 0)
- **表示の意味 (定義単位で直す)**: 箇所は週次 `latest.json` の `ui_findings`、全 URL は `violations`。直し方は `.claude/rules/page-quality-standards.md`「表示の意味の検査」の「直し方」。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-GEO-ANALYSIS-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-CATEGORY-LANDWEATHER-20261206] UI 是正: category--landweather の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-CATEGORY-LANDWEATHER-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-CATEGORY-LANDWEATHER-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/category--landweather-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `agent|category--landweather` (Claude の確認)
    - [mobile-390/medium] モバイル 2〜3 枚目、「全40件のランキング」の表（category の人口・世帯ページも同じ）: 「単位」列が右端で切れ、「分類」列は画面外にあって見えない。タブレット以上では全列が見えているので、モバイルだけ情報が欠ける。 → モバイルでは単位を値のセルに含めるか、分類列を隠して列数を減らす。
    - [desktop-1440/low] デスクトップ 2 枚目、「全40件のランキング」の「年」列: 「最深積雪」「年間曇天日数」は 2007 年、「湖沼数」は 2005 年と、他の行（2024 年）より大きく古いが、表では同じ見た目で並び、古さが分からない。 → 古い年の行は年を薄く表示するか、注記を付ける。
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-CATEGORY-LANDWEATHER-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-CATEGORY-20261206] UI 是正: category の週次 UI 検査の指摘 2 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-CATEGORY-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-CATEGORY-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/category-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/category/landweather|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-11-21 の週次で再検出)
  - `machine|https://stats47.jp/category/population|a11y_violations` — a11y_violations = 4 (閾値 <= 0)
    - 経緯: 再発 (2026-11-21 の週次で再検出)
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-CATEGORY-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-BLOG-ARTICLE-20261206] UI 是正: blog-article の週次 UI 検査の指摘 10 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-BLOG-ARTICLE-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-BLOG-ARTICLE-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-article-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/blog/depopulation-area-medical-facilities|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/household-spending-before-after-inflation|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/international-cooperation-volunteer-map|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/per-capita-income-gap|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/population-migration-tokyo-concentration|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/precipitation-snow-regional-gap|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/prefecture-salary-gap-career|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/prefecture-salary-remote-gap|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/public-phone-count-gap|broken_images` — broken_images = 1 (閾値 <= 0)
  - `machine|https://stats47.jp/blog/purchasing-power-adjusted|broken_images` — broken_images = 2 (閾値 <= 0)
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-BLOG-ARTICLE-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。

### [UI-FIX-BLOG-20261206] UI 是正: blog の週次 UI 検査の指摘 1 件を直す

タグ: [UI・UX] [種類:不具合] [実行:sweep] [検証:npx tsx .claude/scripts/page-quality/ui-findings.ts --assert-handled data/page-quality/backlog-batches/UI-FIX-BLOG-20261206.txt] [起票:2026-12-06] [領域:サイト]

- **自動起票**: 対象 `data/page-quality/backlog-batches/UI-FIX-BLOG-20261206.txt`・状態 `data/page-quality/ui-findings-queue.json`・正典 `.claude/rules/page-quality-standards.md`「UI 指摘のループ」。
- **スクショ (最新の週次)**: [mobile-390](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-mobile-390.png) / [desktop-1440](https://storage.stats47.jp/state/page-quality/screenshots/latest/blog-desktop-1440.png)。検査の詳細は `data/page-quality/metrics/LATEST.md`。
- **対象**:
  - `machine|https://stats47.jp/blog|a11y_violations` — a11y_violations = 3 (閾値 <= 0)
    - 経緯: 再発 (2026-11-21 の週次で再検出)
- **次**: 原因をコードから特定して直し、関係する unit test と `npm run design-system:check -w apps/web` を通す (撮影による誤検知の扱いは正典「UI 指摘のループ」)。
- **記録**: 直した指摘は `npx tsx .claude/scripts/page-quality/ui-findings.ts --mark-fixed <key> --note "<何を変えたか>"`、直さないと判断した指摘は `--mark-by-design <key> --note "<理由>"`。デザイン方針・画像制作・外部契約などオーナー判断が要る指摘は、決めてほしいことを書いた `[実行:対話]` のカードを backlog に起票してから `--mark-owner <key> --card <そのカード ID> --note "<何を決めてほしいか>"` (カードが閉じた後も残っていれば pending に戻る)。まとめて付けるときは `@data/page-quality/backlog-batches/UI-FIX-BLOG-20261206.txt`。本番確認は release 後の週次監査が行い、再検出されたら pending に戻って再起票される。
- **停止条件**: 本番 deploy・R2 push をしない。判断できない指摘は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全対象が pending でなく、done 以外は理由 note 付き)。
### [ADSENSE-AUTO-TOP-CLS-01] スマホで自動広告が見出しの真上に入り、ページ全体が 395px 下へずれる (CLS 0.39〜0.47) のを止める
タグ: [収益化] [種類:不具合] [実行:ユーザー] [起票:2026-12-05] [期日:2026-12-12] [領域:広告]

- **実測 (2026-12-05 06:01 JST・PageSpeed Insights・`/ranking/total-population`・スマホ)**: Lighthouse の性能 50・LCP 11.1 秒・CLS 0.423・ユーザー補助 99・SEO 100。実ユーザーの 28 日 (CrUX) は LCP 4.2 秒・INP 134ms・CLS 0.22・TTFB 2.5 秒で、ウェブに関する主な指標は「不合格」。PSI のずれの原因の欄は `div[data-slot=panel-grid]` (AdSense が祖先に付ける `style="height: auto !important"` 付き) の 1 件だけ。
- **発生源 (2026-12-05・本番を 375×812 で開き `PerformanceObserver` の layout-shift を読んだ)**: 読み込みから約 10.2 秒後に、自動広告の `div.google-auto-placed` (高さ 375px・`ins` は filled) が ArticleShell の header の `div.min-w-0` の先頭、つまり h1 の真上に差し込まれた。この 1 回で h1 104→499px・操作 161→556px・地図と表の格子 261→656px と動き、CLS 0.390。ほかの自動広告 (出典の見出しの上・body 末尾・アンカー) は画面の外か固定なので、ずれに数えられていない。
- **履歴**: `data/psi/history.csv` のスマホの CLS は 10-21〜11-06 が 0、11-13 が 0.23、11-20 が 0、11-28 は全 19 URL で 0.37〜0.47 (自動広告は 11-04 から管理画面でオン)。差し込む位置が回によって違うと考えられるが、11-28 の位置は記録が無く未確認。
- **採らなかった案と理由**: パネルの直後に高さを固定した手動の枠を置く案は、本文の下に手動の広告の段がすでにあるのに自動広告が上に入っているので、見出しの上への差し込みを止める根拠が無いとして見送った (2026-12-05 オーナー決定)。広告インテントは 2026-12-04 の調査で LCP の要素「統計データを調べる」の出元と疑ったが、ランキングページでは `google-anno-skip` で止まっている (`apps/web/src/lib/google-adsense/ad-intent-scope.ts`) ので誤り。この文言の出元は未確認。CSS で `.google-auto-placed` を隠すのは AdSense の広告コードの改変に当たりうるのでしない。
- **方針 (2026-12-05 オーナー決定)**: 自動広告は残し、AdSense の「除外エリア」(support.google.com/adsense/answer/12626543・2026-12-05 参照) でランキングの見出しの周りだけ in-page の自動広告を止める。
- **次**: ① オーナーが AdSense の「広告」→「サイト別」→ stats47.jp の編集 → プレビューをスマホにし、ランキングページの見出しの周りを除外エリアにして保存する ② 翌日、本番の `/ranking/total-population`・`/ranking/annual-sunshine-duration`・`/areas/13000`・`/` を 375×812 で開き、上と同じ方法で h1 より上に `.google-auto-placed` が無いことと CLS を測る (1 ページで設定した除外が同じ型のページ全体に効くかは未確認なので、型ごとに見る) ③ 2 週間、ランキングのスマホの 1,000 PV あたり収益を設定前の 2 週と比べ、`data/improvement/adsense-improvement/improvement-log.md` に記録する。
- **停止条件**: 除外の後に 1,000 PV あたり収益が 20% 以上下がり、かつ CLS が 0.1 以下に下がっていないなら、除外を戻してほかの案 (広告の量の調整) を比べる。
- **完了条件**: 型ごとの代表ページのスマホの lab CLS が 0.1 以下で、28 日後の CrUX の CLS (p75) が 0.1 以下に向かっているか、向かっていない理由が記録されている。
- **関連**: `ADSENSE-OVERLAY-AB-01` (アンカーと全画面の A/B。CLS 0.224 の基準値はこのカード)、`GSC-CRAWL-WASTE-01` の 6 (TTFB)、`GSC-IMPRESSION-DROP-1113-01`。

### [GSC-COV-SITEMAP-20261205] GSC 是正: sitemap に無い未登録ページ 10 件を sitemap へ載せるか noindex にする

タグ: [インフラ・計測] [種類:改善] [実行:sweep] [検証:node .claude/scripts/gsc/build-coverage-queue.mjs --assert-handled data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261205.txt] [起票:2026-12-05] [領域:サイト]

- **自動起票**: `sync-coverage-backlog.mjs` が是正キュー (`data/gsc/coverage-remediation/coverage-remediation-queue.json`) の pending から作った。対象 URL の一覧は `data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261205.txt`。手順の正典は `.claude/skills/analytics/gsc-coverage-remediation/SKILL.md` Phase 4。
- **対象**:
  - https://stats47.jp/api/ranking/agriculture-forestry-fisheries-expenditure-ratio-pref-finance/download?format=json (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-17)
  - https://stats47.jp/api/ranking/airport-count/download?format=geojson&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-16)
  - https://stats47.jp/api/ranking/airport-count/download?format=json (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-17)
  - https://stats47.jp/api/ranking/alcohol-sales-per-adult-beer/download?format=kml&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-15)
  - https://stats47.jp/api/ranking/alcohol-sales-per-adult-sake/download?format=geojson&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-15)
  - https://stats47.jp/api/ranking/alcohol-sales-per-adult-total/download?format=json (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-17)
  - https://stats47.jp/api/ranking/alcohol-sales-per-adult-wine/download?format=geojson&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-16)
  - https://stats47.jp/api/ranking/ambulance-hospital-arrival-time/download?format=geojson&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-15)
  - https://stats47.jp/api/ranking/ambulance-transported-deaths/download?format=json (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-16)
  - https://stats47.jp/api/ranking/ambulance-transported-severe/download?format=geojson&basis=original (HTTP 200 / GSC: crawled-not-indexed / sitemap 未掲載 / 最終クロール 2026-11-17)
- **次**: 200 を返すが sitemap に無く、Google も登録していない。sitemap の生成元 (`apps/web/src/app/sitemap.ts` と参照している config) で除外している理由を読み、`--probe <url>` で本文量を見て、検索に出す価値があれば sitemap へ載せ、薄い・重複なら noindex にする。同じ種類の URL は同じ規則で揃える。
- **記録**: 直した URL は `node .claude/scripts/gsc/build-coverage-queue.mjs --mark-in-progress <url> --note "<何を変えたか>"`、対応不要と判断した URL は `--mark-by-design <url> --note "<理由>"`。まとめて付けるときは `@data/gsc/coverage-remediation/backlog-batches/GSC-COV-SITEMAP-20261205.txt` を渡す。本番反映後は日次の URL Inspection が登録を確かめて done にする。
- **停止条件**: Indexing API を使わない。本番 deploy・R2 push をしない。判断できない URL は pending のまま残し、このカードを消さない。
- **完了条件**: 検証コマンドが exit 0 (全 URL が pending でなく、done 以外は理由 note 付き)。
- **済み (2026-12-10)**: 10 件を含む sitemap-gap の pending 917 件は、全件がランキングのダウンロード URL (意図した noindex) だった。50 件を Googlebot UA で取得して全件 200・`X-Robots-Tag: noindex` を確かめ、917 件を `--mark-by-design` で記録した。検証コマンドは exit 0。次の取り込みから同じ URL が溜まらないよう、`packages/ops/src/gsc/coverage-policy.mjs` の是正対象外にダウンロード URL を足した。カードは消してよい。

### [CRITIC-PATTERN-YEAR] critic の指摘「年の食い違い」が 3 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「年の食い違い」(`year`) の BLOCK/MAJOR を 3 本の記事で 4 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 automotive-industry-transformation-map: 図と本文は 2023 年に固定されていますが、R2 の公開データは製造品出荷額等と付加価値額が 2024 年、従業者数が 2025 年まで進んでいます。
  - 2026-11-25 automotive-industry-transformation-map: 図と本文は 2023 年に固定されたままですが、R2 の製造品出荷額等 values.json は 2024 年 (愛知 59.3 兆円、2 位は大阪 19.8 兆円) まで公開されています (取得: https://storage.st…
  - 2026-11-25 croquette-consumption-expenditure-prefecture-gap: 最新年 (2025 年) が R2 にあります。
  - 2026-11-25 school-nonattendance-pattern: seoTitle は「不登校率比較 2024」ですが、データは 2023 年度 (調査の公表は 2024 年) で、本文は年度を WARNING の中でしか書いていません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `year` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-CORRELATION] critic の指摘「相関の読み方」が 3 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「相関の読み方」(`correlation`) の BLOCK/MAJOR を 3 本の記事で 5 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-17 academic-achievement-lifestyle-habits: 中学 3 年生の節の「生活習慣のうち通塾率だけが両方の学年で正の関係を示した」は事実と違う。
  - 2026-11-17 academic-achievement-lifestyle-habits: 通塾率の頑健性が片側の指標だけで書かれている。
  - 2026-11-17 academic-achievement-lifestyle-habits: 家庭学習と通塾率の相関 -0.17 を「塾で学ぶ県と家で学ぶ県が分かれる傾向」と読んでいる。
  - 2026-11-30 swimming-pool-public-vs-total-general-project-investment: 散布図の節と TIP callout の「緩やかな右肩上がり」「ばらつきも大きく、強い相関とまでは言えません」「緩やかな相関」(冒頭近くの description、末尾近くの段落にも「緩やかな相関にとどまる」とある)は、swimming-…
  - 2026-12-01 local-government-debt-burden: 散布図の読み取りがありません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `correlation` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-SOURCE] critic の指摘「出典・統計表」が 4 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「出典・統計表」(`source`) の BLOCK/MAJOR を 4 本の記事で 4 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 assembly-answer-chatgpt-5steps: 「手戻りを半減」「元県庁職員 (20 年)・数百本」は出典も根拠もない主張です。
  - 2026-11-25 sme-business-sentiment-regional-gap: 冒頭の注記「中小企業景況調査が公表するのは全国と8地域の値だけで、都道府県別の値は存在しません」と、最後の節の「都道府県の差は見えません」は言い過ぎである。
  - 2026-11-30 household-spending-before-after-inflation: [hunk外] 冒頭の名目+4.6%・実質+0.9%・実質賃金・約15.3万円の試算と、後半の「年間2万品目超」の値上げに出典がありません。
  - 2026-11-30 expenditure-structure-comparison: 都市部の民生費の理由は出典がありません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `source` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-REGION] critic の指摘「地域のくくり」が 4 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「地域のくくり」(`region`) の BLOCK/MAJOR を 4 本の記事で 4 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 croquette-consumption-expenditure-prefecture-gap: 「北海道、東北地方、九州地方、沖縄県では支出額が低めの傾向」の東北は、本文の値で支えられません。
  - 2026-11-25 school-nonattendance-pattern: 地方のくくりが値と合いません。
  - 2026-11-25 tuna-consumption-quantity-vs-annual-new-inpatients-general: 「埼玉県、千葉県、神奈川県、茨城県、静岡県はいずれも東京圏かその近郊にある県です」は、静岡県が誤りです (東海地方で、東京圏の近郊ではありません)。
  - 2026-11-30 engel-coefficient-prefecture-ranking: [hunk外] 「近畿圏全体に共通する傾向」とありますが、奈良県は 27.4%で 47 県の単純平均 27.8%を下回ります。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `region` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-CHART-TEXT] critic の指摘「図と本文」が 4 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「図と本文」(`chart-text`) の BLOCK/MAJOR を 4 本の記事で 4 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 black-tea-expenditure-ranking: 緑茶と紅茶の散布図は、県名が付いているのが宮崎・佐賀・静岡・福岡の4県だけで、緑茶が多く紅茶も多い茨城・神奈川・奈良・京都には名前がありません。
  - 2026-11-25 school-nonattendance-pattern: 「上位に並ぶのは宮城・北海道・島根・栃木といった地方県で、人口規模の大きい都市部は見当たりません」は、図の 5 位の福岡 (76.90、人口が全国 9 位の県) と食い違います。
  - 2026-11-25 sme-business-sentiment-regional-gap: 節見出し「地域差は、製造業で広がり、非製造業で縮んだ」は、本文と data に合わない。
  - 2026-12-01 local-government-debt-burden: local-debt-ratio-ranking.svg の題が右端で切れ、「地方債現在高の割合（対歳出決」までしか表示されません (描画して確認。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `chart-text` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-VALUE] critic の指摘「数値・順位の食い違い」が 5 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「数値・順位の食い違い」(`value`) の BLOCK/MAJOR を 5 本の記事で 6 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 automotive-industry-transformation-map: seoTitle「1位愛知58.0兆円は2位静岡の2.9倍、2005年は2.0倍」と description「2位の静岡県19.8兆円の2.9倍、2005年は2.0倍でした」は、2005年の 2.0 倍も静岡との比に読めます。
  - 2026-11-25 automotive-industry-transformation-map: 愛知の突出を示す比較で、比べる相手が揃っていません。
  - 2026-11-25 black-tea-expenditure-ranking: 「緑茶を多く買う県の多くは、紅茶が中央値の859円以下に収まっています」は、数え方が示されていません。
  - 2026-11-25 engineer-telework-prefecture: 「在宅は少ないのに年収は上位」の群に、テレワーク率が中央値 (10.5%) より高い県が混ざっている。
  - 2026-11-25 waiting-children-progress: 新しい節は、滋賀県が上位3都県に入ったのは「滋賀県で待機児童が増えたからではなく」、7年前と「ほぼ同じ人数のまま残ったため」とし、滋賀と三重の線は「ほとんど動いていません」と書く。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `value` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-STRUCTURE] critic の指摘「構成・冗長」が 5 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「構成・冗長」(`structure`) の BLOCK/MAJOR を 5 本の記事で 6 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 automotive-industry-transformation-map: 公開済みの /blog/manufacturing-aichi-dominance (愛知58兆円・最下位沖縄との約115倍・1人あたり6,826万円・総額と効率の対比) と、第 1 節の中身がほぼ重なります。
  - 2026-11-25 automotive-industry-transformation-map: 第 1 節の 1 人あたり出荷額 (約 6,800 万円) と静岡・大阪との対比、愛知 58 兆円と最下位沖縄との約 115 倍は、公開済みの /blog/manufacturing-aichi-dominance と中身が重なります。
  - 2026-11-25 black-tea-income-gap: 第 2 節の図「紅茶消費支出額 上位5・下位5」は、姉妹記事 black-tea-expenditure-ranking の図 (black-tea-ranking.svg、同じ指標・同じ上位5+下位5) と同じ内容で、年収の情報を持たな…
  - 2026-11-25 black-tea-expenditure-ranking: 姉妹記事との重複が残っています。
  - 2026-11-30 heating-cost-vs-disposable-income: 「この「二重の不利」」の直前の文が注記に差し替わり、「この」の指す内容がなくなりました。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `structure` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-READER-VALUE] critic の指摘「読者価値」が 6 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「読者価値」(`reader-value`) の BLOCK/MAJOR を 6 本の記事で 8 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 black-tea-income-gap: 第 3 節末尾「年収の高い県が『たくさん買う』のか『高いものを買う』のかは、県によって違っている可能性があります」は問いに答えておらず、裏付けも無い。
  - 2026-11-25 black-tea-expenditure-ranking: 「大都市なら上位とは限らない」節の結論が、記事自身のデータの全体像と逆向きです。
  - 2026-11-25 traffic-accident-deaths-regional-risk: 記事の看板の主張「死者数と死傷者数の間にほとんど関係は見られませんでした」に数字が無い。
  - 2026-11-25 traffic-accident-deaths-regional-risk: 「車社会の県ほど死者は多いか」への答えの向きが読者に伝わりにくい。
  - 2026-11-25 waiting-children-progress: 利用率の節は「同じ向きに並ぶとは限りません」の例に、島根(利用率3位・待機0)、鹿児島(1位・12人)、愛知(43位・57人)だけを挙げている。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `reader-value` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-TITLE-PROMISE] critic の指摘「タイトル・約束」が 9 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「タイトル・約束」(`title-promise`) の BLOCK/MAJOR を 9 本の記事で 9 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 traffic-accident-deaths-regional-risk: 論文型 (issue:C07 の answers) の約束を満たさない。
  - 2026-11-25 waiting-children-progress: 導入の「推移・ランキング・地図の順に、減り方と残り方の地域差を確かめます」のうち、都道府県ごとの「減り方」は一度も示されていない。
  - 2026-11-25 assembly-answer-chatgpt-5steps: 「10 倍」と「12 分」の根拠が、筆者の記憶による見積もりのままです。
  - 2026-11-25 croquette-consumption-expenditure-prefecture-gap: 題「なぜ北陸勢が上位独占なのか」と description「上位を占める理由を探ります」に、本文は答えません。
  - 2026-11-25 school-nonattendance-pattern: 題の「小中一貫して『低不登校県』になる条件とは」、導入の「なぜ福井は小中ともに全国最低水準を達成できるのか」「なぜ東京は 30 位、大阪は 23 位なのか」に、本文は答えを持ちません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `title-promise` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-CAUSAL] critic の指摘「原因の断定」が 10 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「原因の断定」(`causal`) の BLOCK/MAJOR を 10 本の記事で 16 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 ambulance-hospital-arrival-time-prefecture-gap: 「長い県は首都圏と東北…」節の「救急の要請が多い地域では、受け入れを照会しても病院がすぐに応じられず、何度も照会を重ねる事案が起こりやすくなります」は、記事の指標 (所要時間の平均のみ) では裏付けが取れない一般論を断定で書いている。
  - 2026-11-25 ambulance-hospital-arrival-time-prefecture-gap: 同節の「首都圏では県境を越えて病院を探すことも珍しくなく」も同様に出典の無い事実の断定。
  - 2026-11-25 ambulance-hospital-arrival-time-prefecture-gap: 「短い県は…」節の「これらの県は、県の中心となる都市と主な病院の位置が比較的まとまっている点で共通していると考えられます」は、記事内のどのデータでも確認できない共通点を挙げている。
  - 2026-11-25 ambulance-hospital-arrival-time-prefecture-gap: 結びの「…地域の病院と消防がどう連携しているかを映す数字だといえます」と「救急車の速さよりも」は、冒頭で「段階の内訳は切り分けられない」と認めた内容を超えた断定。
  - 2026-11-25 ambulance-hospital-arrival-time-prefecture-gap: 「距離が効くのは主に現場への移動と病院への移動の部分で、全体の差を左右しているのは、それ以外の段階である可能性があります」は、北海道 (15 位) と東京 (1 位) の 2 例だけで距離の寄与を小さく見積もっている。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `causal` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [CRITIC-PATTERN-DEFINITION] critic の指摘「定義の取り違え」が 12 本の記事で繰り返した。writer の規約か gate に入れる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-12-05] [領域:サイト]

- **事象**: 直近の窓で、blog-critic が型「定義の取り違え」(`definition`) の BLOCK/MAJOR を 12 本の記事で 16 件出した。critic の目視でしか見つかっていない。例:
  - 2026-11-25 automotive-industry-transformation-map: 冒頭の NOTE が書き手の作業事情を読者に見せています。
  - 2026-11-25 black-tea-expenditure-ranking: 「茶類全体への支出額に対する紅茶の比率」の段落は、分母の定義を取り違えて読ませています。
  - 2026-11-25 croquette-consumption-expenditure-prefecture-gap: 値の対象が書かれていません。
  - 2026-11-25 croquette-consumption-expenditure-prefecture-gap: 冒頭と補足が逆のことを言っています。
  - 2026-11-25 school-nonattendance-pattern: 論文型の台帳 (E05) は「定義・計上の仕方が県で違いうる」を落とし穴としますが、本文にその断りがありません。
- **次**: 機械で判定できるなら quality-gate に検査を足す (公開済み記事で誤検知 0 件を確かめてから blocker にする)。できなければ `.claude/rules/blog-quality-standards.md` と article-writer の指示に書く。
- **完了条件**: 検査か規約が入り、`.claude/config/critic-finding-types.json` の `definition` に `promotedAt: "<入れた日>"` を書いた。
- 起票元: `critic-findings-digest.mjs` (台帳 `data/blog/critic-findings/`)

### [MAC-MINI-MIGRATION-01] Mac mini への移行を完走する（ログイン・launchd・予定タスク）
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-12-02] [領域:サイト]

- **起点 (2026-12-02)**: 新しい Mac mini（hostname `daisukenomac-mini`）へ移行中。clone・`npx npm@10.8.2 ci`・`.env.local` は済み。経緯と全体の残りは obsidian vault の `dairy/2026-W49.md`「Mac mini の移行の残り」。
- **済み (2026-12-02)**: キーチェーン 8 件・`vault-key`・a8 / note / kdp / rakuten / x / gsc のログイン・取得用 clone `~/stats47-measurement`・Playwright の Chromium・`.local/kdp-account.local.json`（knownAsin）。この Mac で週次の取得を通し 5 件中 4 件が pass（`e7348740c`。note は記事 2 本の欠けで `report_incomplete`、今朝の MacBook の実行と同じ）。A8 の state は `~/.local/share/asp-sessions/a8-state.json` へ移して symlink を張った。GSC は `uruhayato373@gmail.com` でログインする（`stats47jp@gmail.com` では `account_mismatch`）。`auth-credentials.json` の gsc の loginId は `uruhayato373@gmail.com` に直した。
- **やること**: (1) キーチェーンの `stats47-measurement-gsc` は ID が `stats47jp@gmail.com` のままで、管理画面 `/ops/auth` が「ID 不一致」を出す（GSC は自動ログインしないので取得には影響しない）。オーナーが `security delete-generic-password -s stats47-measurement-gsc` のあと `security add-generic-password -s stats47-measurement-gsc -a uruhayato373@gmail.com -w` で登録し直す。threads・moshimo はログインしない (2026-12-02 オーナー判断。Threads は投稿方針の整理まで止め、日次タスクの `threads-topup` は `paused`。doboku-note 側の `~/Library/Application Support/doboku-note/login-check.sh` の点検対象からも外した。元は同じ場所の `.bak-20261202`)。(2) 済み: 日次タスク `com.stats47.daily-task` を登録 (staged の 5 本は 11-30 にこの 1 本へまとめた旧登録なので有効にしない)、予定タスク `stats47-weekly-review-2` (土曜 07:30) を登録。(3) MacBook 側の日次タスク・予定タスクを止めたことを確かめる (明朝 09:00 から A8・KDP・note の入り直しが 2 台で重なる)。
- **注意**: `~/Library/Application Support/doboku-note/login-check.sh` は stats47 の「確認できない」「stale」を拾わず、誤って「全て有効」を出す。直すまで当てにしない。この Mac の npm は 11 系で、`npm ci` は `npx npm@10.8.2 ci` で通る（`packageManager` は 10.8.2）。
- **完了条件**: `npm run measurement:status` の保存済みセッションの確認で、取得元がすべて確認できる。二重実行を避けるため MacBook 側の予定タスク・launchd を止めたことを確かめる。
- **追記 (2026-12-02)**: この Mac で日次タスクを登録した (`daily-task.sh install`。初回は全段 ok、Threads の補充は `paused` で止めている)。`.claude/scripts/model-usage/collect-local-usage.mjs` がこの Mac の会話記録 1 件だけで `.claude/state/metrics/model-usage/local-mac.json` を書き直し、MacBook で積んだ 58 件・W29〜W49 の集計が消える差分になった (コミットせず戻した)。同じ `local-mac.json` を 2 台の Mac が書く限り毎回起きるので、MacBook を止めたあとも、この Mac の書き込みが過去の週を消さないこと (既存の週を残して足す) を確かめてから差分をコミットする。
- **観測 (2026-12-05)**: 土曜 07:34 に MacBook 側の旧予定タスク (`stats47-weekly-review`) とこの Mac の `stats47-weekly-review-2` の取得が 1 分違いで並走した (develop の 0ab8b43a4 が MacBook の実行)。Mac mini 側の収益明細の commit は rebase 衝突で push できず、取得用 clone のブランチ `unpushed/2026-12-05-measurement` に残る (取り直しの ea8221c67 で記録は入った)。(3) の MacBook の予定タスクの停止は済み (2026-12-05 オーナー報告。MacBook 側の報告の表は無く、止めた件数と未 push の有無は未確認)。確かめ方: 12-12 (土) の朝の週次の取得が Mac mini の `stats47-weekly-review-2` の 1 回だけで、`~/Library/Logs/stats47/weekly-saturday.log` に rebase の衝突が無く、origin/develop に MacBook の実行のコミットが無いこと。並走していたら MacBook を再点検する。

### [LOCAL-DEBT-METRIC-NOTE-01] 地方債残高の指標に、満期一括償還の積立分を含まない注意が無く、選べる単位も誤っている
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-12-01] [領域:データ]

- **事象 (2026-12-01・地方債の記事の再審査)**: ① `data/metrics/local-debt-current.ts` の normalizationOptions の単位が、金額 (千円) の指標なのに「件/10万人」「件/100km²」② 同ファイルと `local-debt-current-ratio.ts` に、満期一括償還の返済用の積立分を残高から除く扱いの description・note が無く、ランキングページに注意が出ない (県の公表残高より小さくなることがある。根拠 [令和6年版地方財政白書](https://www.soumu.go.jp/menu_seisaku/hakusyo/chihou/r06data/2024data/r06czb01-02.html))。
- **併せて直す (2026-12-01・審査の残り)**: 記事の確認項目 1 つ目に主語が無く、将来負担比率などにも積立分の扱いが当てはまるように読める (「地方債現在高とその歳出比には」を足す。次の改稿で)。指標定義シート (`packages/ops/src/blog/build-metric-definition-sheet.ts`) が将来負担比率・実質公債費比率の対象・分母を「企業 / 割合」と出す。
- **完了条件**: 単位が金額の単位になり、2 指標に積立分の注意が入って、指標の分母・期間の判定が前後で変わらないことを確かめて本番に出ている。

### [ADSENSE-DESKTOP-YIELD-01] パソコンの 1,000 PV あたりの広告収益がスマホの 4 分の 1 である理由を、枠とページ種別ごとに調べて実験を 1 つ決める
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-11-30] [領域:広告]

- **起点 (2026-11-30・オーナーと NotebookLM の壁打ち)**: 確定 7 日 (2026-W47) の `data/adsense/history-devices.csv` はパソコン PV 7,220・RPM ¥40・見える割合 61%・表示/PV 1.80、スマホは RPM ¥160・表示/PV 3.49。PV の約 7 割がパソコン。W43 の ¥25 から ¥40 へは上がっている。パソコンだけを対象にした施策は backlog にも improvements にも無い。
- **次**: ① パソコンの枠ごと・ページ種別ごとの表示・見える割合・単価を記録から出す (枠の記録に端末の内訳が無ければ、土曜の取得に足す) ② 差の大きい 1 つに実験を 1 つ決める (配置か形式。`ADSENSE-FORMAT-EXPERIMENT-01`・`ADSENSE-PLACEMENT-01` と同じ枠を同時に触らない)
- **禁止**: 冒頭への敷き詰め・本文を画面外へ押し出す配置・一律の遅延読み込みの拡大 (`ADSENSE-LAZYLOAD-01` で RPM が下がった)。目標値は実測が出るまで置かない。
- **完了条件**: パソコンの内訳が記録され、実験 1 件が improvements に baseline と判定の期日つきで登録されている。
- **済み (2026-12-01)**: ① 内訳 (W47): 差はほぼ全部が自動広告。手動枠はパソコン ¥31/1,000 PV・スマホ ¥17 (表示 1,000 回あたり ¥19 と ¥18)、自動広告はパソコン ¥9・スマホ ¥142、うちアンカーはパソコン表示 171 (要求は PV の 6%)・スマホ 2,404。配置や形式の問題ではない。枠ごとの端末別は記録に無かったので、取得の契約に `units-platforms` (AD_UNIT_ID × PLATFORM_TYPE_CODE → `data/adsense/history-units-platforms.csv`) を足した (12-05 の W48 から)。② 実験は improvements `ADSENSE-DESKTOP-AUTOADS-01` (判定 12-19)。手動枠の実験は W48 の枠 × 端末と `ADSENSE-PLACEMENT-01` の判定の後に決める (同じ行に記載)。完了条件を満たした。


### [NOTE-CIRCULATION-AUDIT-FIX-01] note の回遊監査のエラー 20 件を直して Issue #1149 を閉じる
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [検証:node .claude/scripts/note/audit-note-circulation.mjs] [起票:2026-11-30] [領域:チャネル]

- **起点 (2026-11-30・オーナー指示「直すべきことは直す」)**: 統合 301 を不具合と数える監査の誤りは直した (errors 23→20、警告 148→130。note は引数付き URL でカードを作れないので転送リンクは書き換えない)。
- **残り**: ① `recovered-nf5b4ced7a736` の本文のリンクとカードを `…-15plus` から `…-10plus` へ (本文の数値 25.6%・14.0% は 10plus の 2021 年値と一致することを確認) ② `b-hottest-prefecture` のハッシュタグが 62 個 (95 以上にする。`update-published-hashtags.mjs`) ③ `a-annual-paid-leave-11-days-or-more-ratio`・`a-manufacturing-industry-annual-income` をマガジン `m4709a61adf77` へ追加 ④ 有料記事 `d-geo-*` 5 本の無料部分に導入・画像・出典と、無料記事からの導線を足す (16 件。画像の制作が要る)。①〜③の note への書き込みはログイン済みの専用プロファイルで 1 日 10 本以内
- **2026-11-30 反映済み**: ① `recovered-nf5b4ced7a736` の 15歳以上のカードを 10歳以上への文字リンクに置き換えた (公開 API で 15plus 0 件・下書きなし)。ツールは反映後の照合で「Verified source image bytes changed」(別のカードの画像が承認時から変わった) を出したが、本文は反映済み。③ 2 記事をマガジン `m4709a61adf77` へ追加した (公開一覧 14 本)。残りは ② と ④。カード画像の照合の失敗は、次の置き換えの前に承認画像の台帳を取り直す
- **② 反映済み (2026-11-30)**: 止まった原因は、編集画面がリンクカードを表示用の HTML (`external-article-widget`) に作り直して送ることだった。`update-published-hashtags.mjs` は無料で区切りの無い記事では公開中の本文をそのまま送るように直し、`b-hottest-prefecture` は本文が 1 バイトも変わらず 62 → 99 個になった
- **完了条件**: 監査の errors が 0 で、Issue #1149 を閉じる。


### [GEO-UNUSED-DATA-CONTENT-01] R2 にある未使用の GIS データ (約 6GB) を、検索の需要があるコンテンツへ展開する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-30] [領域:サイト]

- **起点 (2026-11-30・オーナー提案「消すより展開できるコンテンツを」)**: `gis/mlit-ksj/` の m250r6・m500r6・A31a・L03-b 系・A38・A40・A33 は取り込み済みで、どの Geo 分析にも使われていない (`app/geo/data-catalog/items.json` の usedInAnalyses が空)。
- **需要の手がかり (GSC W47・7 日の表示)**: 「2050年 人口 都道府県」72・「2050年 人口ランキング 市町村」11、「〇〇県 土砂災害警戒区域」6 種以上で各 5〜16 (クリック 0)、「洪水が多い県ランキング」46、「千葉県 津波 危険度 ランキング」16、「gis 土地利用」32。
- **次 (順に)**: ① A33・A40 の商用利用を一次資料で確かめる (カタログは manual-review) ② 2050 年人口をメッシュ (m250r6・m500r6) で市区町村の中まで示す Geo 分析を作る ③ 既存の洪水の分析の県集計から県ランキングを作れるか確かめる ④ ① で商用可なら県別の土砂災害警戒区域のページ ⑤ まとめて 1 回で公開し、対象の検索語の 4 週を improvements に置く。
- **停止条件**: 商用が要確認のデータは、確認が済むまで公開の成果物に使わない。新しい部品は作らない。
- **完了条件**: ②③ が公開されて対象の検索語の観測が improvements にあり、④ は実施か見送りの理由が書かれている。
- **① の結果 (2026-11-30・一次資料)**: A33 は「CC_BY_4.0（一部制限）」で商用・再配信可、ただし一部の県が条件付公開 (どの県かは未特定) https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A33-2024.html 。A40 は条件付公開を含み、京都府・長崎県は商用利用の前に県への連絡が要る。宮城・三重・島根は各県の規約に従う https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-A40-2024.html 。台帳 (license=cc-by-4.0-partial・manual-review) と一致するが、県ごとの条件と許諾の証跡を書く欄が無い。R2 には A33 49 件・A40 9 件が公開の根拠なしに置かれている (匿名で取れるかは未確認)。次: A33 の条件付公開の県を特定して台帳に記録し、県単位で使えるか決める。A40 の京都・長崎への連絡はオーナー判断
- **③ の判定 (2026-11-30)**: 作れる。先例は low-elevation-population-ratio-5m (Geo 分析の県集計を fetcherKey manual の指標にし、relatedRankingKey で分析と結ぶ)。元は公開 R2 の `app/geo/population-flood-risk/item.json` の 47 県 (欠損 0)。2020 年の人口基準の割合は富山 69.2%・福井 64.4%・徳島 62.1%… 沖縄 5.1% (11-30 に確認)。同じ定義の既存指標は無い (flood-* は被害の実績)。題は「洪水浸水想定区域に住む人口の割合」(想定最大規模・1km メッシュ・2020 年人口)、「洪水が多い県」とは書かない。手順: 指標を isActive false で足す → item.json から値を取り込む ingest を external-metric-ingest.yml に登録して CI で上げる → isActive true → relatedRankingKey → ranking-publisher。停止条件: 上位県の差が実際の危険度でなく河川管理者の資料提供の範囲の差と分かったら、注記に書くか見送る (未検証)

- **② の審査 (2026-11-30・analysis-critic・公開前に直す)**: 定義と生成物は `f9f360d4c` で手元のブランチにあり、未 push・未公開・status は ready でない。担当の agent は止まり、次の修正は手つかず。①「高知が最大 62.03%」は、半減の線を 0.3〜0.7 で動かすと北海道・秋田に入れ替わるので断定をやめて感度表を置く。②区画数の割合 39.6% の横に人口の割合 5.58% と人口帯別の半減率を並べる。③「1人未満」を原典が 0 人とした区画 39,117 と 0 超 1 未満 25,928 に分け、題の「消える」を言い換える。④07999 は福島の複数市町村の合算 (4,104 区画・45.2 万人) なので原典コード表で確かめ、municipalityCount に注を付ける。22131〜22137 は浜松の旧区と明示する。⑤市区町村の行は単独の区画だけの合計で、またがる区画 (2020 年人口の 6.86%) を含まない。またがる人口の割合と区画数を併記し、20 区画未満は順位から外す。「2050年 人口ランキング 市町村」の総人口には答えないと書く。厳密な市区町村合計には 250m か社人研の市区町村推計が要る。⑥caveats に「区画間の差は年齢構成と原典の無居住化・総和調整から出る」と書く。⑦official-policy.json に mesh1000r6 の行を足す。あわせて preflight の area-year-entrypoint と、登録の無い test.skip を直す。

### [PUBLIC-REPO-CONTENT-DECISION-01] 公開リポジトリに残る有料原稿・秘密の扱いを 1 回で決める
タグ: [収益化] [種類:意思決定] [実行:ユーザー] [起票:2026-11-24] [領域:商品] [待ち:判断]

- **起点 (2026-11-24)**: 同じ判断 (公開リポジトリの中身と git の履歴をどうするか) を問うカード 3 枚 (`KDP-MANUSCRIPT-PUBLIC-REPO-01`・`NOTE-PAID-HISTORY-EXPOSURE-01`・`GIT-HISTORY-SECRET-PURGE-01`) を 1 枚にまとめた。
- **事実**: `uruhayato373/stats47` は PUBLIC。Kindle の書き下ろし原稿 178 ファイルが追跡されていて販売中の本の本文の一部が GitHub で読める (2026-11-04)。有料 note の原稿 `docs/31_note記事原稿/` が git の履歴に残る (2026-10-13・8ce8358c41)。履歴に API キーが残る (2026-07-11 起票。失効・rotation 済みかは未確認)。KDP Select の独占の条件にも関わる (`KDP-ROYALTY-RATE-CHECK-01`)。
- **決めること**: (a) 履歴はそのまま (既に公開済みと割り切る) / (b) 原稿を repo の外 (R2 の非公開領域) へ移し、`git filter-repo` で履歴から消して force push (全クローン・フォーク・CI キャッシュに影響し取り消せない。GitHub のキャッシュ削除依頼も要る) / (c) リポジトリを private にする (GitHub Actions の無料枠と Cloudflare 連携への影響を先に調べる)。
- **同じ確認**: 対象の API キーが失効・rotation 済みかと、今の tree に秘密が残っていないか (秘密検査)。`packages/product-factory/src/data/pack-snapshots/` など有料商品の中身が repo にないかの棚卸し。
- **禁止**: オーナーの決定なしに履歴を書き換えない・force push しない・branch を消さない・公開設定を変えない。
- **完了条件**: 方針が決まって実行され、(b)(c) なら GitHub 上で有料の本文と秘密が読めないことを確かめた。(a) なら理由を事業戦略へ記録した。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: private 化は Actions の無料枠を超える見込み (7 日で 390 run)。現在の tree の原稿を repo の外へ移す案 (b) の前段だけ検討 / 外部設定

### [NOTE-PUBLISHED-DUPLICATES-DECISION-01] note 上で同じ記事が別 URL に複数回公開されている 8 組をどうするか決める
タグ: [SNS・マーケ] [種類:意思決定] [実行:ユーザー] [起票:2026-10-21] [領域:チャネル] [待ち:ログイン]

- **事実 (2026-10-21、`data/note/articles.json` の照合)**: 題名が同じで別の noteUrl を持つ公開済み記事が 8 組ある。
- **決めること**: 重複をそのまま残すか、片方を非公開にして残す方へ導線をまとめるか。有料の 3 組は購入者がいる可能性があるので、非公開にする前に購入の有無を記録 (`data/authenticated/revenue-history.json`) で確かめる。
- **停止条件**: note 上の記事の削除・非公開化はオーナーの判断と操作だけで行う (Claude はしない)。
- **完了条件**: 8 組の扱いが決まり、決めた操作の後に台帳の status が実際の公開状態と一致している。
- **統合 (2026-10-26)**: `NOTE-RECOVERED-DUPLICATE-CONSOLIDATION-01` をこのカードへ統合した。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 各組 1 本を残し、他を非公開 (8 組に売上 0) / 公開 (操作はオーナー)

### [BLOG-OUTBOX-PASS-PUBLISH-01] `contents/blog/` で審査 PASS のまま止まっている下書きを公開するか決める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **状態 (2026-10-28)**: review.md が PASS の下書きは 7 本で、事実照合は 7 本とも通る。品質ゲートを今も通るのは `population-decline-land-price-divergence` だけ。5 本 (`elderly-welfare-expenditure-prefecture-gap`・`evacuation-plan-coverage-urban-prefecture-gap`・`intellectual-crime-tokyo-kagawa-gap`・`sme-business-sentiment-regional-gap`・`vacant-housing-rate-inherited-home-risk`) は未登録のタグ (UNREGISTERED_TAG)、`nursery-shortage-urban-prefecture` はスマホ用 SVG の欠落で落ちる。
- **次**: ① 5 本のタグを登録済みのものに替えるか台帳に足す ② nursery は `generate-article-charts.ts --slug nursery-shortage-urban-prefecture` でスマホ用 SVG を作る ③ 通ったものを `generate-blog-article.ts --ingest <slug>` で確定し、オーナー承認後に develop へ push する (公開は `blog-auto-publish.yml`)。
- **追加 (2026-10-28)**: headless の実測で審査 PASS した 3 本 (`dried-udon-soba-consumption-quantity-prefecture-gap`・`general-hospital-count-vs-elderly-single-person-households`・`avg-salary-police-prefecture-vs-national-assessment`) を `published: false` のまま branch `claude/determined-newton-2d077c` に置いた。後の 2 本は題材の弱さ (BLOG-TOPIC-PAIR-PER-CAPITA-01) があるので、公開するかは題材ごと判断する。
- **注意**: 2026-10-28 に headless の審査 (基準を blog-critic に揃えた版) を `vacant-housing-rate-inherited-home-risk` に掛けたところ、blog-critic (Agent) の PASS 後も「山梨を西日本に含める」「人口移動を因果として断定」の blocker が残っていた。公開前に各本を審査し直す。
- **決めてほしいこと**: 7 本を公開するか (月の上限 BLOG-MONTHLY-CAP-01 の枠に入れるか)。
- **BLOG-PUBLISH-AUDIT-KAKEI-01 から移した構造の問題 (2026-11-24)**: `blog-auto-publish.yml` の送り箱の掃除が、記事と関係の無いサイト全体の検査 (`audit:public-data-contract`) の成功を条件にしている。ランキングのデータの不備で落ちた run (10-28・11-01・11-05) では掃除が走らず、`contents/blog` に R2 と同じ原稿が 236 本たまった (11-24 に `prune-published-outbox.mjs --apply` で消した)。掃除を記事の公開の成否だけに結びつける。
- **オーナー決定 (2026-11-25)**: 7 本は、タグと図を直して審査し直す。PASS した本を一覧で出し、公開はその一覧でもう一度承認を取る。月の本数の枠に数える。
- **実態の確認 (2026-11-25)**: 7 本のうち 6 本はすでに本番で公開されていた (公開 R2 と本番がともに 200)。未公開は `sme-business-sentiment-regional-gap` の 1 本だけで、未登録のタグ 2 つ (景況感・日銀短観) を登録済みの「経済」「地域差」に替え、承認まで公開されないよう `published: false` にした (品質ゲートは blocker 0)。blog-critic で審査し直している。
- **残り (2026-11-25)**: ① sme の審査の結果と公開の承認 ② 公開中の `vacant-housing-rate-inherited-home-risk` に、副題「上位5県は西日本に集中」(4 位は山梨県) と、人口の流出を原因と言い切る文が残っている。直すには再公開の承認が要る ③ 送り箱の `population-decline-land-price-divergence` は公開済みの記事の古い下書き (`published: false`) で、消してよいかを確かめる ④ 10-28 の headless の 3 本と、送り箱の掃除を公開の成否だけに結びつける件。
- **sme の審査し直し (2026-11-25)**: blog-critic は REVISE (BLOCK 1・MAJOR 4)。副題・節見出し 2 つ・冒頭の注記・8 地域の区分の説明を data に合わせて直し、品質ゲートは blocker 0。再審査 (差分) の結果待ち。未対応の MINOR 3 件 (九州・沖縄の全産業の低下を製造業の節に置いた書き方、短観の主語の崩れ、「本州の4地域」) は review.md にある。**公開が 2026-12-11 (第 186 回の公表予定) より後になるなら、「2026年7-9月期」「最新」の書き方と値を第 186 回に更新してから出す。** 審査の指摘の台帳への記録 (`record-critic-findings.mjs`) は未実行。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 検査を通るのは 1 本だけ。見送ったのはこの操作だけで、カードの残りは続く
- **2026-12-06 の確認 (新規 11 本の公開のとき)**: 10-28 の headless の 3 本は今の品質ゲートを通るが、公開しなかった。`dried-udon-soba-consumption-quantity-prefecture-gap` は 2024 年の値で書かれ、指標の最新年は 2025 年 (`app/ranking/dried-udon-soba-consumption-quantity/item.json`)、同じ品目の支出額の記事が 10-28 に公開済み。`general-hospital-count-vs-elderly-single-person-households` は 2023 年と 2005 年の件数どうしの組、`avg-salary-police-prefecture-vs-national-assessment` は仕組みを書けない組。次: 3 本を送り箱から消すかをオーナーが決める (推奨は消す。乾うどん・そばの数量は、書くなら 2025 年の値で書き直す)。
- **2026-12-07 オーナー決定**: 10-28 の headless の 3 本は消す。`contents/blog/` から削除した (3 本とも `published: false`、本番は 410)。カードの残りは ① sme の公開判断 ② vacant-housing の副題と因果の文 ③ `population-decline-land-price-divergence` の古い下書き ④ 送り箱の掃除を公開の成否だけに結びつける件。

### [CRITIC-PATTERN-RECUR-01] critic の同じ指摘 9 型が、規約へ格上げした後も 11-25 の記事で繰り返している
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-30] [領域:サイト]

- **事象**: `critic-findings-digest.mjs` は `promotedAt` より後の指摘だけを数える。11-28 に、格上げ済み (11-14 または 11-23) の 9 型 (region・chart-text・year・structure・value・definition・reader-value・causal・title-promise) が 3〜7 本の記事で再び出て、型ごとに 9 枚起票された (2026-11-30 に 1 枚へ統合)。規約か gate が書き手に効いていない。
- **次**: 型ごとに、規約に入れただけ (article-writer への指示) か、quality-gate の機械検査かを一覧にする。機械で判定できる型 (year・value・title-promise など) から gate を足す。公開済み記事で誤検知 0 件を確かめてから blocker にする。
- **完了条件**: 9 型それぞれに gate があるか、gate にしない理由が書かれ、次の digest で同じ型が minArticles 未満になる。
- **2026-11-30 の実例 (value 型)**: swimming-pool-public-vs-total-general-project-investment は、散布図の source.json が pearsonR 0.908 なのに本文が「緩やかな相関・強い相関とまでは言えない」と書いていた。source.json の pearsonR と本文の相関の強さの語の食い違いは機械で止められる (quality-gate に足す候補)

### [RANKING-VIEW-CONSOLIDATE-FOLLOWUP-01] 見方違いのページの統合 (2026-11-25) で残した後片付けと、調査で見つけたランキングの不具合
タグ: [サイト品質] [種類:改善] [実行:対話] [起票:2026-11-25] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: `RankingItem` の未使用 2 項目を消して type-check を通す

- **起点**: 同じ指標の見方違いの 118 ページを親のページの計算方法 (`?norm=`) へ統合した (gsc improvement-log `RANKING-VIEW-CONSOLIDATE-01`)。範囲を絞ったので次が残った。
- **残り (統合の後片付け)**: ① 誰も書かない項目 `normalizationBasis`・`demographicAttr` を型 `RankingItem` から消し、読み手 (web・remotion・sns・correlation の約 42 ファイル) を直す。値は 2026-11-21 の SQLite 廃止で全件空になり、空のときの代わりの文字で黙って表示が壊れていた (下段のボタンの「総数・総数・総数」)。組み立ての横に `satisfies Record<keyof RankingItem, 出どころ>` を置き、誰も書かない項目を型検査で止める ② テーマ・県ページ (`data/areas/databook/template.json`)・調査ハブ (`data/surveys/editorial/editorial.json`)・ブログの台帳が転送したキーを直書きしていて、サイト内リンクが 301 を 1 回経由する。`hrefFor` はブラウザも読むので台帳を丸ごと import しない。小さな対応表を生成するか、参照を親 + 見方に書き換えるかを決める ③ R2 に残る転送したキーの AI 解説・OGP・ページカードの片付け (消す仕組みが無い) ④ CSV ダウンロードの「全ての見方」に series の列が無い
- **済み (2026-11-27・調査で見つけた不具合)**: ⑦ 見方を選んだときも選択肢の小数の桁で書くようにした。⑤ ⑥ は画面に出ない死んだ経路だったので消した (都道府県のページの市区町村の切り替え `AreaTypeToggle`・都道府県内の絞り込み `parentAreaCode`・描画ごとの市区町村の定義の R2 の読み取り)。市区町村へは `RankingAreaUnitSwitch` のリンクで移る
- **停止条件**: ③ は R2 の削除なので、対象の一覧を出してオーナーの承認を取ってから CI で行う。
- **完了条件**: ①〜④ がそれぞれ直ったか、見送りの理由が書かれている。
- **① の大半 (2026-11-30・eaaf7419d)**: `normalizationBasis`・`demographicAttr` を型 `RankingItem` と読み手 37 ファイル (web・remotion・ranking・types・sns の手順書) から消した。2 項目をつなぐだけの `RankingDisplayContext.attributes` と、書き手 `resolve-ranking-presentation.ts` の 2 か所も消した (全 workspace の型検査、web の vitest 全件 416 ファイル・3,242 件が通過)。実データの表示は変わらない。Remotion Studio の見本の副題だけ補足の文字が消える。① の残り: `satisfies Record<keyof RankingItem, …>` の検査を書く。②〜④ は未着手
- **観測 (2026-12-12・W49 週次監査 ranking-integrity)**: 所属漏れ (all.json で有効なのに category の items.json に無い) が 30 件で、W48 から 2 週続く。`generate-ranking-items` の作り直しで消えるか、category の付け忘れかを確かめる。

### [KAKEI-PRODUCTION-REMAINS-01] 家計調査の展開の制作の残り (貯蓄・負債のテーマ・県ページの品目・note のカード・楽天の枠)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-22] [領域:サイト]
- **2026-12-04 前提の変更**: アフィリエイトは停止中なので、楽天の枠の作業は進めない。
- **2026-11-30 の棚卸し**: 次の 1 段: ① 貯蓄・負債テーマの原典の確認

- **起点**: CONTENT-KAKEI-EXPANSION-01 を反映だけに絞ったときの残り (2026-11-22)。
- **次**: ① 貯蓄・負債のテーマが 2019 年の全国家計構造調査だけ ② 県ページの食の品目が 47 県共通の 6 品目 (area-databook-designer の判断) ③ `KAKEI-MULTIAXIS-01` の残り 1 件 (貯蓄・負債の都市比較) ④ `b-kakei-expense-*` 10 本の note に有料 note のカードとマガジンへのリンクを足すか (#1064。note の編集はオーナー承認) ⑤ 楽天の枠の「納豆」の詰め込み出品の扱い。サービスと家賃の 7 指標の改名はオーナーの保留のまま。
- **停止条件**: 年次値と 3 年平均、県庁所在市と県全体、支出額と購入数量を混同する候補は公開しない。薄い記事を作らない。
- **完了条件**: ①〜⑤ がそれぞれ実装されたか、見送りの理由が書かれている。

### [DATA-PACK-BUNDLE-01] 作り直したデータ集のパック 13 本を note の有料記事へ差し替える (数日に分ける)
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-05] [領域:商品] [待ち:ログイン]

- **済み (2026-11-22)**: 地図の境界を国土数値情報 N03 系から e-Stat「令和2年国勢調査 町丁・字等別境界データ」を都道府県で結合したものへ替えた (`scripts/build-prefecture-boundary.mts`。47 県・人口が国勢調査の総人口と一致)。時系列 (縦持ち CSV・指標ごとの Excel)・全指標の PowerPoint と SVG の地図の生成器を足した (`generate --id <ID> --version <V> --bundle`)。P-03 で生成して図形の数 2,350 (50 指標 × 47 県) を確かめた。オーナー決定 (11-22): 公開中の 13 本も e-Stat の境界の版へ差し替える。
- **次 (実行順)**: ① P-01〜P-11 を 1 本 1 ZIP で生成する (どれも 50MiB 未満。実測 6.3〜24.2MB) ② P-12 (161MB)・P-14 (58MB) は分野ごとにまとめて 50MiB に収める (オーナー決定 11-22「大きい分野ごとにまとめて数日で」) ③ note の添付は 1 日 10 回までなので 2〜3 日に分けて差し替える ④ 添付と無料部分の説明 (`data/note/paid-landing/`) とカタログ `data/note/articles.json` を同じ差分で直し、差し替えた日を `data/products/price-history.json` に記録する。価格は変えない。
- **注意**: 今の snapshot は納品済みの版と指標の数が違う (P-01 は 134 → 155)。固定 SHA の納品版ではなく、新しい版の生成として扱う。PowerPoint・Excel の実機での確認はしていない。境界のファイルは `.local/data-packs/_boundary/` (30 日の掃除の対象。消えたら `build-prefecture-boundary.mts` で作り直す)。Kindle の `build-cover-background.mts` も同じ境界を読むようになった。
- **完了条件**: 13 本の添付が新しい中身に替わり、カタログ・無料部分の説明・`price-history.json` が同じ差分で直っている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 11-22 オーナー決定「13 本も差し替える」

### [PRODUCT-REFERRAL-MEASURE-01] note の本文リンクに計測用の UTM を付け、商品への送客を販売まで測れるようにする
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run products:sales --workspace=@stats47/product-factory -- validate] [起票:2026-11-03] [領域:商品] [待ち:ログイン]

- **済み (2026-11-14)**: 計測コード (GA4 の `product_click`・販売台帳の `coverage`・UTM 規約 `config/inbound-utm.mjs`) は本番反映 #1272 で main に入り、実験 EXP-013 を running にした。6 週の観測は `improvements.md` の `PRODUCT-REFERRAL-OBS-01` (判定日 2026-12-26) へ引き渡した (2026-11-22)。
- **残り**: EXP-013 の対象記事だけ、note の本文リンクに UTM を付ける (`node .claude/scripts/note/update-published-navigation.mjs --slug <key>`。note の 403 が解けてから、ログインは人手。全記事を一括で変えない)。Kindle の出典ページのリンクは次の再アップロード (`KDP-K-S1-08-REUPLOAD-01`) で入る。
- **禁止**: アトリビューション分析はしない。欠測を 0 にしない。note の編集はオーナー承認の後。
- **完了条件**: EXP-013 の対象記事の本文リンクに UTM が付き、公開 API の本文で確かめた。

### [SCRIPTS-TO-PACKAGES-01] パッケージのスクリプトが .claude/scripts の道具を呼ぶ 12 ファイルを片付ける
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:node .claude/scripts/lib/check-claude-boundary.mjs] [起票:2026-11-19] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 例外 11 ファイルのうち 2〜3 ファイルを移す

- **済み**: アプリと packages が読む `.claude/scripts` の部品 69 を packages へ移した (2026-11-19 リリース・PR #1288)。
- **次**: 基準 `.claude/config/claude-boundary-baseline.json` の理由が「減らす対象」の 11 ファイル (`packages/ai-content/src/scripts/{generate-blog-article,generate-parallel,write-blog-batch,write-blog-headless}.ts`・`packages/data-configs/scripts/{build-estat-availability,validate-business-plan}.ts`・`evidence/japan-zue.ts`・`packages/r2-storage/src/scripts/r2-key-classes.ts`・`packages/r2-storage/vitest.config.mts`・`packages/ranking/src/scripts/audit-survey-taxonomy.ts`・`apps/web/scripts/export-yoy-timeseries.ts`)。呼ぶ側を `.claude/scripts` へ移すか、呼ばれる道具を packages へ移す。記事の lint・e-Stat の API 層・Google 接続は SCRIPTS-TO-PACKAGES-02 で packages/ops へ移したので、それを呼んでいた行は import を書き換えるだけで消せるものがある。
- **次 (2) テーマの取り込みの残り 23 本 (2026-11-22 実測)**: `.claude/scripts/themes/` に `ingest-*.mjs` 23 本と `stage-theme-expansion.mjs` (合計 1.88 万行。最大は `ingest-energy-gender.mjs` 2,657 行) が残り、同じ種類の 26 本は `packages/ops/src/themes/` にある。2026-11-19 の移動 (`df05bfbd2c`) は「テストが読む本体」を基準にしたので、テストの無い取り込みの CLI が残った。テストを書く回に `npm run claude:scripts:move` (`keepEntry: true`) で移す。指標の定義 (`data/metrics/*.ts`) と出典台帳 (`data/themes/sources/*.json`) が旧パスを名指ししているので、旧パスに入口を残し、定義のファイルは書き換えない。
- **停止条件**: 移した部品を使う週次の workflow を、移すたびに動かして確かめる。
- **完了条件**: 基準に残る行が恒久の例外 (品質のゲートの基準・パスを入力として持つだけ) だけになる。テーマの取り込みは `packages/ops/src/themes/` に 1 か所にまとまり、`.claude/scripts/themes/` には入口だけが残る。
- **進捗 (2026-11-25・28dd17db6)**: `apps/web/scripts/export-yoy-timeseries.ts` を消し、`yoy:build` の script から `build-yoy-timeseries.cjs` を直接呼ぶ形にした (基準は 34 → 33 行)。「減らす対象」の残りは 10 ファイル。

### [PACKAGES-DEPS-FOLLOWUP-01] packages の依存の整理で残した 2 点 (data-configs と ops の循環・turbo の inputs の重複) と、main への反映期限
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run knip:deps] [起票:2026-11-21] [期日:2026-12-20] [領域:サイト]

- **済み (2026-11-21・develop)**: packages の宣言を import に合わせた (未宣言の内部・外部依存を宣言し、使われていない leaflet 一式・gis の d3・product-factory の gis などを削除)。
- **① 済み (2026-11-21・オーナー指示)**: `packages/database` とローカル SQLite 層 (それを開くスクリプト 11 本・skill 3 本・agent `db-schema-manager`・hook `check-local-db.js`) を削除した。KSJ の候補台帳は `data/geo/ksj/catalog.json` (台帳 `geo.ksj-catalog`) へ移し、`ksj-catalog-monthly.yml` の書き戻し先も変えた。**次回の月次 (2026-12-01 JST 03:00) より前に develop→main のマージが要る** (main の workflow 定義は旧パス `packages/database/seed/` へ書こうとして失敗する)。ブログのスナップショット生成の fallback は古い seed から記事台帳 `blog.articles` に替えた。
- **② `data-configs/scripts` → `@stats47/ops` を宣言していない**: `ops/src/data/lib/print-metric-*.ts` が `@stats47/data-configs` を読むので、逆向きも宣言すると turbo が循環で止まる。読まれているのは `@stats47/ops/datasets/dataset-shape.mjs` (形の検査) だけなので、これを data-configs か下の層へ移せば循環が消える。product-factory も同じファイルの `NOTE_URL_PATTERN` を読む。
- **③ `turbo.json` の `data/**` の inputs 30 行**: build・lint・type-check・test に同じ内容が 4 回書かれ、同期を確かめる検査が無い。turbo は inputs の共有 (変数) を持たないので、`config/datasets.mjs` から生成して `--check` で一致を見る形が候補。
- **完了条件**: ①の変更が 2026-12-01 より前に main へ入り、その月次の run が `data/geo/ksj/catalog.json` を書き戻す (または増減なしで success)。②の循環が消えて `data-configs` に `@stats47/ops` を宣言でき、③の inputs が 1 か所の正本から作られる。`npm run knip:deps` と `npm run type-check` が通る。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: なし。理由: origin/main の ksj-catalog-monthly.yml が新しい置き場を参照済み
- **期日の引き直し (2026-12-06)**: ① は済み (ksj-catalog-monthly の 12-02 の定期実行が success)。残りは ② data-configs と ops の循環と ③ turbo の inputs の生成で、今週の計画に無い

### [DATA-SCHEMA-FOLLOWUP-01] data/ の型と Schema の二重管理・Schema の無い作業状態・寿命の残り
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-22] [領域:サイト] [待ち:判断]

- **済み (2026-11-22・develop・未 push)**: 外部キー 54 本を `config/datasets.mjs` に宣言 (231 → 285 本。)
- **① 型と Schema の二重管理 (オーナー判断)**: `data/` の JSON を読む 168 の読み込み口のうち 131 が手書きの型へ `as` でキャストし、Schema から型を作る仕組みが無い。案 (a) Schema から型を生成して手書きの型を置き換える (json-schema-to-typescript などの依存が 1 つ増える)、案 (b) 手書きの型は残し、型と Schema の項目の一致をテストで固定する (`packages/data-configs/scripts/generate-metric-schema.ts` と同じ考え方)。
- **② Schema の無い作業状態の残り**: コードが読むのに Schema の無い state・series が約 40 行。うち `affiliate.audits` (`data/affiliate/{name}-latest.json` の 9 ファイルが別々の形) と `search-growth.state` (3 ファイル・14MB が別々の形) は 1 つの Schema にできないので、行をファイルごとに分けるか `oneOf` にするかを決める。`affiliate.catalog` は書き手が 2 本 (`affiliate-status.mjs --write`・`affiliate-apply.mjs --commit`) で、afb の項目の識別子が書き手によって `pid` と `promotionId` に分かれる (afb 118 件のうち 19 件が両方を持つ)。識別子を 1 つにそろえてから書き手に形の検査を入れる。
- **③ 書き手と実データの食い違い (2026-11-22 の Schema の引き締めで見つけた分)**: `data/seo/improvement-log.json` の 2026-11-14 の `lastReview`・`reviews[]` は `note`・`reason` を持ち `period`・`snapshotHash` が無い手書きの行で、書き手 (`packages/ops/src/search-growth/lib/keyword-cycle.mjs`) はこの形を書かない。`data/affiliate/affiliate-catalog.json` の moshimo の履歴 16 行 (2026-07-28) は `status` が無く、今の書き手はこの形を書かない。どちらも Schema は任意の項目として受けている。
- **④ `note.dashboard` の寿命**: ファイル名が集計期間の開始日で始まる (`2021-05-01_2026-09-11_<取得時刻>.json`) ので、名前で並べて古いものを消す今の寿命の仕組み (`prune-state-snapshots.mjs`) では、取得の新しい全期間のファイルから消えてしまう。取得時刻で並べる形を寿命の仕組みに足すか、ファイル名を取得時刻から始める形に変えてから寿命を付ける (21 ファイル・8.1MB)。
- **完了条件**: ①の方針が決まり、型と Schema のずれが機械で検出される。②の 2 行が Schema を持つ (または行が分かれる)。`npm run check-datasets` と `npm run type-check` が通る。
- **追補 (2026-11-22)**: 11-22 に足した参照 `sns.buzz-map-specs` の `spec.data.values.$keys` → `areas.cities` が、`no-station-muni.json`・`towns-villages.json` の cityCode 01695〜01700 (北海道の北方領土の 6 村) で警告になる。areas.cities に無いのが正しいなら、spec から外すか参照の `where` で除く。
- **2026-11-30 オーナー判断 (判断表)**: (b)。理由: (a) は依存が 1 つ増える。(b) は既存と同じ考え方

### [GIT-PUSH-SSH-TIMEOUT-01] 会社の Windows PC で、push の前の検査が通った後に git が exit 141 で止まり push が届かない
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [起票:2026-11-16] [領域:管理]

- **起点 (2026-11-16 観測)**: `git push origin <branch>` が、push の前の検査 (`pre-push-tests.mjs`、約 10 分) がすべて通った直後に exit 141 で止まり、リモートは更新されなかった。
- **[仮説]** git は検査を走らせる前に GitHub との SSH 接続を開き、約 10 分の検査の間に社内ネットワークか GitHub がその接続を切る。**検証**: ① 検査が短く済む push で 141 が出ないか ② `~/.ssh/config` の github.com に `ServerAliveInterval 30` を入れて (オーナーの了解の上) 検査ありの push が通るか。
- **次**: 仮説が支持されたら ② の設定を入れるか、検査を先に別で走らせてから push する手順を決める。支持されなければ git の trace (`GIT_TRACE=1 GIT_SSH_COMMAND="ssh -v"`) で止まる位置を見る。
- **禁止**: 検査を毎回 `--no-verify` で飛ばす運用にしない (飛ばすのはオーナーの許可のあるときだけ)。
- **完了条件**: この PC で検査ありの push が 3 回続けて届く。

### [BACKLOG-LEDGER-PARALLEL-FLAKE-01] 台帳の並行記録のテストが Windows で 3 回に 1 回落ち、push を止める
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [検証:node --test .claude/scripts/backlog-loop/__tests__/record-backlog-outcome.test.cjs] [起票:2026-11-16] [領域:管理]

- **起点 (2026-11-16 観測)**: この会社の Windows PC で、`record-backlog-outcome.test.cjs` の「並行して記録しても 1 件も欠けない」が単独で 3 回中 1 回落ち、push の前の検査 (`pre-push-tests.mjs`) では 2 回続けて落ちて push が止まった。
- **観測 (2026-11-24)**: 同じ PC の push の前の検査で再び落ちた (記録の 1 件が欠けた)。単独では 3 回中 1 回落ちた。同じ検査で `data-refresh-scoped-workflow.test.mjs` も Windows で必ず落ちる (`WINDOWS-LOCAL-GATES-01`) ので、この PC からは検査を飛ばさないと develop へ push できない。
- **[仮説]** 同時に 24 本がロックを取り合い、待ちの上限で諦めたプロセスが 1 で終わる。負荷の高い push 前の検査で落ちやすい。**検証**: 失敗したプロセスの stderr を残すよう `stdio` を変えて再現し、理由を読む。
- **次**: 理由を確かめてから、ロックの待ち方 (record-backlog-outcome.mjs) かテストの並列数のどちらを直すかを決める。テストを消したり並列数を 1 にしたりして通すのは禁止 (同時書き込みで欠けないことを守るテストのため)。
- **完了条件**: 単独で 20 回続けて通り、push の前の検査でも落ちない。

### [NSM-REVENUE-INPUTS-01] 収益を日 × 商品の明細で持ち、土曜の週次レビューをスケジュール済みタスクで自動実行する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:node --test packages/ops/src/metrics/__tests__/revenue-rollup.test.mjs] [起票:2026-11-14] [領域:管理] [進行中]

- **方針 (2026-11-14 オーナー決定)**: 売上は販売元のレポートの粒度のまま、日 × 商品 × 種類の明細を `data/revenue/daily/<チャネル>-<年月>.json` (台帳 `revenue.daily`・Schema 付き) に持ち、週・月・年は `revenue-rollup.mjs` の集計で作る。明細も git に置く。週次レビューはこの Mac のスケジュール済みタスク (X 返信の承認リストと同じ方式) にし、最後まで自動で進める。計画の全文は `~/.claude/plans/gentle-strolling-tide.md`。
- **済み (2026-12-02)**: 5 チャネルの明細を取る経路と過去分。週次の判定 (`product-revenue.mjs`・管理画面 `/strategy/revenue`・週次 Issue・KPI の有料購入) は明細から出し、明細が週を覆わないときだけ `revenue-history.json` に戻る。集計 `data/strategy/revenue/rollup/` と AdSense の明細の書き込みは `measurement-collect-local.sh` が毎週作る。明細の範囲: Kindle 2026-09-03〜 (「ロイヤリティの見積り」の期間指定。画面は約 90 日前までで、それより前は `sales-ledger.json` の月別の確定だけ)・楽天 2026-01-01〜・A8 2026-08-01〜 (stats47 だけの日別は取れないので、サイト別の通算 0 円を根拠に行なし)・AdSense 2026-05-24〜11-21 (08-20〜28 は旧アカウントで記録も API の鍵も無く未計測)・note 2025-12-01〜 (販売履歴。月別の合計が売上 API の締め額と一致することを確かめた)。過去分の入口は `backfill-revenue.mjs`。
- **次**:
  1. **AdSense の 11-22 以降**は、土曜の週次 CI が日別の記録を書いたあと、Mac の取得が明細へ入れる。12-05 の取得の後に `data/revenue/daily/adsense-2026-11.json` の範囲が 11-30 まで延びたことを確かめる。
  2. A8 で発生があった月は日に割れず判定不能になる。発生が出たら、案件別 (program-detail) から stats47 の分を日に割れるかを決める。あわせて、週次収益の A8 は確定額を使っていて NSM の定義 (発生額) とずれている (`weekly-revenue.mjs` の a8 の行。明細が週を覆う週は発生額に置き換わる)。
  3. スケジュール済みタスクの週次レビュー (この Mac は `stats47-weekly-review-2`) を 1 回通し、初回のトークンを `model-usage` で記録する。
- **停止条件**: パスワード・2 段階認証・CAPTCHA を自動で通さない。欠測を 0 円で埋めない。main へのマージと本番デプロイをタスクから行わない。
- **完了条件**: 管理画面のホームで週次収益と有料購入が金額と件数で出る週があり、土曜のタスクがレビューと計画の保存まで 1 回通った。

### [OPENDATA-ARCHIVE-01] e-Stat 外の原本を非公開 R2 に一度だけ固定し、共通スキーマ経由で展開する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-14] [領域:データ] [待ち:判断]

- **背景**: e-Stat 外の取り込み (`.claude/scripts/themes/ingest-*.mjs` 約 50 本) がそれぞれ原典を取りに行くため、同じサイトを何度も取得・確認している。
- **済み (2026-11-14・`99bd3ce5b` ブランチ `claude/open-data-archive`)**: 段 1 の基盤 (台帳 `open-data.fetch-recipes`・`open-data.snapshots`・`open-data.expansion`、取得の型 5 種の `.claude/scripts/open-data/fetch-source.mjs`、正規化 `normalize-source.mjs`、非公開 R2 の 2 区分、workflow `open-data-source-archive.yml`)。
- **済み (2026-11-14・段 2)**: 136 件すべてに recipe があり、`--all --dry-run` で 33 件・約 4.3GB が取得可能 (失敗 0、商用可 23・不明 10)。
- **済み (2026-11-15・段 3〜4)**: 本番反映 (PR #1274) の後、`open-data-source-archive.yml` を提供元・データセット単位で 1 本ずつ起動し、31 件・1,231 ファイル・4,287MB を非公開 R2 の `open-data/raw/` へ保存した。
- **済み (2026-11-15・段 5 の宣言)**: 12 件の正規化の宣言を `recipes.json` に書いた (Codex)。
- **済み (2026-11-15・段 6)**: 正規化表 12 件から展開候補 87 件を `data/open-data/expansion.json` に記録した (Codex。)
- **済み (2026-11-15・段 6 の再判定)**: blocked 47 件を再判定し、planned 28・rejected 37・blocked 22 にした (Codex。)
- **済み (2026-11-15・段 7 の準備)**: 県ランキング 5 本の指標を isActive: false で登録した (Codex): 中学生の数学平均正答率・小学生の算数平均正答率・熱中症救急搬送人員 (人口 10 万人当たり)・自分によいところがあると思う中学生の割合・第 1 当事者が 75 歳以上の交通事故 (人口 10 万人当たり)。
- **済み (2026-11-16・段 7 の取り込みと公開の準備)**: 本番反映 (PR #1277) の後、`external-metric-ingest.yml` (ingest=open-data-rankings) で 5 本の観測値を公開 R2 の `app/stats/<key>/values.json` へ上げた (run 43772088322。)
- **残り**: (段 2 の続き) 国交 DPF の 34 件は GraphQL API で鍵 `MLIT_API_KEY` が要る。取得の型に `graphql` を足すか、ファイル URL を解決して http-file にするかを決め、オーナーが GitHub secret に鍵を登録する。法人番号・大学ポートレート・CiNii など鍵の要る API も同じく secret の登録待ち。J-FLEC は CI から 403 なので、Mac から取るか `skip` (no-machine-access) にするかを決める。(段 5 の続き) `mode=normalize` は main のコードで動くので、次の本番反映の後に `gh workflow run open-data-source-archive.yml --ref main -f mode=normalize -f target=dataset:<id> -f dry_run=false` を 12 件それぞれ起動し、正規化表を非公開 R2 へ上げる (r2-write の待機枠は 1 本だけなので、ほかの r2-write の run が無いときに 1 本ずつ)。農業集落カード (1.1GB) は正規化の上限 256MB を超えるので見送った。ほかの商用可の残りは、地点・メッシュ・面だけで県・市区町村の粒度が無い。自治体単独のデータセットは対象にしない。(段 6 の続き) 残る blocked 22 件: 交通事故の既存 SSDS 系列の差し替え (公開中のページに効くのでオーナー判断)、日曜休診・日曜営業のフラグの定義確認、NDB の割合の分母キー (同じ母集団の受診者数) の登録。(段 7 の続き・2026-11-16 オーナー決定: 2026-11-17 の反映にまとめる) isActive: true を本番へ出す反映の後に `sync-snapshots` (ranking-items・ranking-values) を回し、`sync-ranking-keys` が開く KNOWN・sitemap の PR を反映し、`purge-cdn.yml` で消してから、5 本の `/ranking/<key>` が本番で 200 を返し値が公開 R2 と一致することを確かめる。OGP も確認する。4 週後に GSC の表示・クリックを測る。残りの planned (学力の国語 2・質問紙 7・道路 3・雪の日の事故 1) は試行の結果を見て広げる。
- **停止条件**: main への反映はオーナーの指示があるまで行わない。新しい recipe の実取得は、1 件 5GB 超か合計 6GB 超ならオーナーに確認する。API 鍵の secret 登録はオーナーが行う。
- **完了条件**: 取得できる全 recipe の原本が非公開 R2 にあり、`snapshots/` の SHA と読み戻しが一致する。展開の試行 5 本が本番で 200。
- **計画**: `/Users/minamidaisuke/.claude/plans/virtual-gathering-hopper.md`
- **OPENDATA-RANKING-PILOT-01 から移した残り (2026-11-24)**: 台帳で商用可否が不明な 31 件の規約確定 / 値の無い公開中の external 指標を止める検査 / R2 push の 3 文書と `open-data-curator.md`・`ranking-publisher.md:64`・`data-provenance-standards.md:117` の記述ずれ。次の候補は管理画面 `/data/open-data`。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: main で動作・鍵の要る 34 件は別扱い

### [CF-CPU-FOLLOWUP-01] Workers CPU 課金の削減の残り (ISR の本番確認・自前クローラー・課金の通知)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-21] [領域:サイト] [待ち:承認]

- **背景**: Cloudflare の請求は 09-15 $11.40 → 10-15 $29.02 → 11-15 $43.71 (全額が Worker `stats47` の CPU)。主因の対策はブランチ `fix/cf-cpu-isr` (`CF-CPU-ISR-01`)。目標は品質を落とさずに月 $5〜10。
- **次 (実行順)**:
  1. **済み (2026-11-21)**: #1292・#1294 で本番反映。2 回目以降が HIT になり、裏の描き直しが止まったことを本番で確かめ、smoke の ISR 検査を strict にした。効果の判定は改善ログ CF-CPU-ISR-01 (期日 11-24)。判定はオーナーの Mac の予定タスク `stats47-cpu-isr-judge` が 2026-11-24 09:00 JST に 1 回走らせる。 **2026-11-24 の実行は保留**: 反映後の snapshot (11-22・11-23) が未着で、手元の `.env.local` に Cloudflare のトークンが無い。反映前の基準は 41,062 秒/日・0.40 秒/件・CPU 約 $24/月 (改善ログに記録)。snapshot が揃ったら再判定する。
  2. 自前の品質監査クローラー: 11-20 (UTC) のフル描画 CPU の UA 1 位は `stats47-page-quality-audit/1.0` (9,564 秒・その日の 21%)。ISR 反映後の週次で同じ値を取り直し、まだ上位なら巡回の対象を「変更のあったテンプレートの代表 URL + 全 URL を週替わりで分割」に絞る案を出す (`.claude/rules/page-quality-standards.md` の担当範囲)。
  3. 送客の無いクローラー: 11-20 の `/ranking/*`・`/areas/*` で ExaSearchBot 約 1,220 秒・SirdataBot 約 510 秒・Amzn-SearchBot 約 90 秒。`robots.ts` で止めるかはオーナー判断 (Googlebot・bingbot は止めない)。
  4. **済み (2026-11-22 確認)**: 課金の通知。予算アラートは $10・$20・$30 の 3 段 (`billing_budget_alert`・メール) が既にあり、「$3 の 1 件だけ」は古い情報だった。変更なし。利用額の上限 (超えたら止める設定) はサイトが止まるので入れない。
  5. R2 (`storage.stats47.jp`) への UA `node` の GET (1 日 約 19 万件): 11-20 のパスは `app/stats/*/values.json`・`app/blog/all.json`、送信元 IP の大半は Azure・AWS の範囲 (ASN はこのプランの GraphQL で引けず未確定)。最多は IPv6 の 1 アドレス `2001:ce8:143:6d31:…` (55,560 件) は **照合済み (2026-11-22)**: オーナーの自宅回線 (eo光・`2001:ce8:143:6d31::/64`) だった。外部ではないので WAF は不要。どのローカル処理が 1 日 5.5 万回読んでいるかは未特定 (R2 の請求は $0 なので急がない)。Azure・AWS 側の残りは外部で、止めるかは R2 が課金対象になったときに決める。
  6. **オーナー作業**: CI の `CLOUDFLARE_API_TOKEN` (ダッシュボードの名前は `stats47` と見られる・未確認) に Workers Observability の読み取り権限を足す。足すまで `fetch-usage.mjs` の route 別 CPU は「取得不能」のまま (CPU 合計は取れる)。トークンの値は変わらないので GitHub Secrets の更新は不要。権限の追加はセキュリティ設定なのでエージェントは行わない。
- **停止条件**: robots の変更・WAF・予算アラートの設定はオーナー承認の後。計測なしに対策を足さない。
- **完了条件**: 2〜6 がそれぞれ「済み」か「やらない (理由)」になり、`CF-CPU-ISR-01` の判定期日 (2026-11-24) の実測が改善ログにある。
- **CF-CPU-ROUTE-WEEKLY-01 を統合 (2026-11-24)**: 6 のトークンへの Observability 読み取り権限の追加で、日次 snapshot の `routeCpu.status` が `ok` になり、週次の Cloudflare の行に route 上位が出ることも確かめる (集計は `packages/ops/src/cloudflare/route-cpu.mjs` で実装済み)。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 判定「届いた」(11-23〜28 平均 23,414 秒/日、基準 41,062 から -17,648、目標 -15,000)。品質監査クローラーを週替わりに絞る。robots での遮断は保留 / 本番反映
- **統合 (2026-11-30・CF-RENDER-CPU-01・PERF-THEME-HTML-SIZE-01)**: Worker の CPU 課金を月 $5〜10 へ下げる枝を 1 枚にする。(a) 本番反映後に代表 3 route の平均 CPU を前後で比べ、下がらなければ cachedFindRankingItem の移設を判断する (計測なしに最適化しない・11-30 判断) (b) household-food-spending の HTML 2.9MB (テーマは 11-23 実測 4.7MB) を、RSC payload の指標キー別の集計から目安 900KB へ縮める
- **(CF-RENDER-CPU-01) 2026-11-30 オーナー判断 (判断表)**: 計測で下がらなければやる。理由: 停止条件「計測なしに最適化しない」。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [STRATEGY-LEDGER-JSON-01] 戦略文書の表・値・決定を `data/` の JSON 台帳へ移し、管理画面が台帳を描く形にする (8 段)
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-13] [領域:戦略]
- **2026-11-30 の棚卸し**: 次の 1 段: 段 4 の文書台帳の 1 本化

- **済み (2026-11-14・414b30d4e)**: 段 3 として、事業計画の見出しを台帳 business-plan.catalog へ移しました (2026-12-03 に台帳ごと廃止)。
- **残り (段 2 の続き)**: .claude/todo/todo-standards.md の [領域:X] の行は、まだ「§5 の領域表」を指しています。doboku-note と同じ文の規約なので、両方のリポジトリへ同じ差分を当てて台帳 business.domain-stances を指すように直します。.claude/todo/monthly.md の参照は、次の /monthly-plan の上書きで直します。
- **残り (段 4)**: 文書の台帳 (business-plan.documents・2026-12-03 に廃止) を 1 本にまとめ、02 §9 と各文書の「関連ドキュメント」を寄せます。/docs と /strategy/policy をナビに載せます。domains.ts の readDocument の基点を引数にして、改善ログ 7 本と週次・月次レビューの全文を管理画面で開けるようにします。
- **残り (段 5)**: data/business/monetization.json (収益モデル・ページ種別の責務・ゲート・チャネル配分) と data/business/decisions.json (02 §3.1 の日付つきオーナー決定) を足します。ゲートと行政検証の段階は、STRATEGY-GATE-TABLE-01 と STRATEGY-GATE-ADMIN-PILOT-01 の禁止に従い、聞き取り台帳から導ける値を手で写しません。
- **残り (段 6)**: data/business/{project,audiences,competitors}.json を足し、01・03・04 と 02 §2.1・§2.2・§3.6 にある重複した表を消します。競合は 03 の版を元にします。
- **残り (段 7)**: data/business/traffic-roadmap.json を足し、閾値を KPI の id に refs で結びます。
- **残り (段 8)**: data/sns/{platform-specs,profiles,content-plans}.json を足し、docs/10_SNS戦略/ の 02・04・05 を廃止して、update-x-profile.cjs を台帳読みに替えます。data/note/series.json に編集シリーズ A〜D の定義を足します。
- **禁止**: docs/00 の 4 本を廃止せず、見出しと番号も変えません (「事業戦略 §5」の形の参照が 60 か所以上あるため)。data/ の既存フォルダを改名しません。管理画面に編集機能と専用の部品を作りません。
- **完了条件**: 戦略の文書に機械が読む表が残っていないこと。npm run docs:check の DG073〜083 が台帳読みで同じ判定を返すこと。管理画面の戦略区分からすべての台帳を開けること。各段は 1 PR とし、台帳・Schema・カタログの行・管理画面の表示・Markdown の表の削除を 1 組にします。
- **進捗 (2026-11-25・3484be48b2)**: `todo-standards.md` の `[領域:X]` の語彙の参照先を台帳 `business.domain-stances` にした (doboku-note 側の同文コピーは未反映)。KPI の M3・M6・M12 の目標値は同日のオーナー決定で消した (段 5 の前提)。

### [DOCS-GOVERNANCE-GAPS-01] 検査の外に溜まった文書 (skill の監査全文・散った設計文書・memory の戦略重複・古い実装計画) を片づけ、検査の範囲に入れる
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run docs:check] [起票:2026-11-13] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: 残り 2 のデザインシステムの統合

- **済み (2026-11-14・`72eb83f94`)**: 監査とレビューの全文 41 件を data/{themes,surveys,seo}/ へ移し、カタログ 5 行と GOVERNED を足した。
- **済み (2026-11-14・`de05d4afa`)**: 文書と現物のずれ 7 点のうち 6 点半を直した。
- **済み (2026-11-14・`483847b0a`)**: `CLAUDE.md` の定期レビューの置き場の 1 行を `data/<取得元>/` に合わせた。
- **済み (2026-11-14・`550309b88`)**: `setup-memory-symlink.mjs` を `.claude/scripts/lib/` へ移し、DG088 の許可リストを型検査の設定 2 件だけにした。
- **残り 1**: 移した 41 件 (`data/{themes,surveys,seo}/` の監査・レビュー全文) の保持期間が未決である。未完了の対策をカードへ拾い、全文を減らす。portfolio・実験台帳・管理画面が個々のファイルを読んでいるので、読み手を先に確かめる。
- **残り 2**: `.claude/design-system/` の 4 文書を `docs/01_技術設計/04_デザインシステム.md` へ統合する (agent 3 件・skill 2 件・rule 2 件・検査 1 件が参照している)。
- **残り 3 (判断)**: 実装計画 43・44・45・47 を統合するか削除するかを決め、実装計画の INDEX に入れる。4 件とも related_backlog が null で、docs:check が DG042 の warning を出している。
- **残り 4**: 「docs/ の Markdown が文書の台帳に無い」検査を足す。文書の台帳を 1 本にする `STRATEGY-LEDGER-JSON-01` の段 4 の後に行う。
- **残り 5 (main 反映後の確認)**: `550309b88` が main に入ったら `sns-weekly-report.yml` を手動で起動し、レポートが `data/sns/weekly-reports/` に書き戻されることを確かめる。日曜 21:00 (JST) の定期実行は main の workflow 定義で develop のスクリプトを動かすので、develop だけ先に進んだ状態で日曜を挟むと、main の定義が旧置き場を `git add` して「変更なし」で抜け、その週のレポートが残らない。挟んだ場合は、反映後に対象の週を指定して手動で起動して補う。
- **残り 6 (判断)**: `data/blog/winning-pattern-reports/` と `data/sns/` の定期レポートの保持期間が未決である。今は prune-state-snapshots のテストに「消さない置き場」として宣言してある。選択肢は、消さずに残す (今のまま) か、RETENTION_POLICIES に件数の上限を足すかの 2 つ。推奨は今のままで、根拠は、週次レポートが 1 件 2 KB 前後で年 52 件にとどまり、週次レビューが前回との比較に過去分を読むことである。
- **完了条件**: 残り 1・2・4・5 が済み、残り 3 と残り 6 の判断が入っていて、`npm run docs:check` と `npm run check-datasets` が通る。
- **進捗 (2026-11-25・f2e1f7303)**: 残り 2 は済み。`.claude/design-system/` の 4 文書を `04_デザインシステム.md` へ統合して消し、参照 (agents・skills・rules・README・検査の文言) を直した。残り 1・3・4・5・6 は未着手。

### [DIR-PLACEMENT-CLEANUP-01] 置き場の規則から外れたスクリプト・データ・設定を正しい置き場へ移す
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-11-13] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: data/ads/placements.json の移動

- **済み (2026-11-14・dc64c4830)**: scripts/ui-theme の 5 件を .claude/scripts/ui/ へ移しました。
- **残り (データ)**: data/ai-content-staging/ を contents/ai-content/ へ、data/ads/placements.json を data/affiliate/ledger/placements.json へ、.claude/config/auth-credentials.json を config/ へ移します。手順は data-storage.md の「置き場を移す手順」に従い、RETIRED に宣言します。ai-content.staging の行は planned を transient に替えます。先に .claude/todo/backlog.md で旧パスを書いた行 (data/ads/placements.json と .claude/config/auth-credentials.json を書いたカード) を新しいパスに直すか、「旧パス」の印を付けます。直さないと RETIRED の検査が commit を止めます。ai-content-gemini-daily.yml は旧置き場を git add します。このため develop への push から main のマージまでを数十分に収めます。
- **残り (スクリプト)**: 1 件だけのドメインを、使い道の近いドメインへまとめます。対象は adsense の oauth-setup・content-operations・db・municipalities・ranking・site・web です。instagram/ と threads/ は .claude/scripts/sns/ の下へ移します。呼び出し元の package.json・workflow・SKILL.md は同じ差分で直します。投稿の workflow は cron で動くので、push から main のマージまでを数十分に収めます。
- **残り (本番の確認)**: main のマージの後、移した workflow (publish-ai-content・ai-content-gemini-daily・Threads と Instagram の投稿) を手動起動し、新しい置き場へ読み書きすることを確かめます。
- **追補 (2026-11-14)**: `config/datasets.mjs` の `ai-content.staging` の行は planned:true のままだが、置き場は outbox である。check-datasets は planned の行に追跡ファイルが当たると error にするので、ランキング解説の公開待ち JSON を push する commit が止まる。transient に替える。
- **完了条件**: 上の置き場が無くなり、npm run check-datasets と npm run preflight:pr が通り、移した workflow が新しい置き場へ書くことを手動起動で確かめています。
- **DATA-LAYOUT-MOVE-01 から移した未決 (2026-11-24)**: SEO の日次系列 (`data/seo/rank-history/`・`selections/`) の保持期間 (`prune-state-snapshots.test.mjs` に「保持期間は未決」で宣言)。 2026-11-22 に 182 件の寿命を付けて外した: 索引 `seo.rank-history-summary` が全件のハッシュをつなぎ過去分の削除を禁じるので、寿命を付けるなら索引を縮める処理と一緒に入れる。
- **進捗 (2026-11-24・e604c688c)**: 1 本だけの `adsense/` を `google-admin/` へまとめた。instagram/ と threads/ は main の cron が名指ししているので、main への反映と同時に移す。残りのスクリプトとデータ 3 件は別の場所の変更を伴う。
- **2026-11-30 (起票候補から)**: `data/ads/placements.json` の ranking の右レールの記述 (「右レールの最後」「ヘッダーの下 80px」) が、11-25 の top-14 の変更と食い違ったまま。placements.json を移すときに一緒に直す

### [PRODUCT-ANALYSIS-WIRING-01] 商品分析の調査候補を一次資料と実データで検証し、改訂案へ追加する
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-12] [領域:商品]
- **2026-11-30 の棚卸し**: 次の 1 段: p-10 の区域版と分母の突合

- **担当**: data-pack-manager。統計定義・原典の確認は estat-researcher、既存配信の取得・投入は data-ingester。
- **展開順と分担**: 既存原票があるP-04/05/06/08の分析例追加を先行し、原典照合が必要な商品は読取り調査を並行する。商品固有の用途・分析レシピは商品別JSON単位で担当を分け、並行編集は別worktreeで最大3体まで。共通resolver・原典別定義・Schema・生成物・検査の統合は親担当だけが変更する。モデルとeffortは実行時に明示し、通常編集はmedium、統計定義の判断はhighを初期値として、手戻りと所要時間を見て調整する。数値計算・画像描画・整合検査は既存CLIで行う。
- **テーマ改訂との共同検査**: テーマの章の追加・改名・削除時は `products.landings` の作成例・改訂分析の `themeRefs` を照合し、LP・テーマ・note初稿を同じ作業で生成・確認する。関係と見出しを別台帳やUIへ複製しない。実装契約は `data-pack-standards.md`、販売版の確定は PRODUCT-LP-SHOWCASE-01。
- **対象の正本**: products.landings.analysisPlan.inputs の decision=investigate と、axes の decision=deferred・採否理由。指標・地域・原典別定義・分析・図・再利用商品は同台帳のID参照から辿る。商品別の候補一覧や完了履歴をこのカードに複製しない。
- **分析軸の残作業**: 医療・教育・商業の推移は複数年の原典と比較条件を確認して採否を決める。家計の品目構成は同年・同世帯区分の内訳/総額を揃えてから採用する。観光の県間比較は取得済み原票で作成例を追加する。順序は既存原票で追加可能な例→不足する年・分母の取得→共通生成と媒体間照合。各商品の詳細と他の保留は `axes` を参照し、単年比較だけで全分析を完成扱いにしない。
- **次・実行順**: ① 調査中の候補について原典の統計対象・区域版・暦年／年度・分母・欠測を確認する ② 用途に適合するものだけanalysisRevisionへ採用し、不適合は理由を残してexcludeにする ③ 共有のproducts:analysis:catalog / products:analysis:build / products:analysis:checkでCSV・Excel・図・LP・note初稿を生成・照合する。再利用先に子商品の値を複製せず、商品参照を維持する。
- **停止条件**: 原典の対象・年・区域・分母を同定できない候補を、利用可能または販売版に収録済みと案内しない。P-03の宿泊者数に市区町村値を推測で補わず、P-14の県庁所在市・対象世帯を県全体と混同しない。
- **完了条件**: 調査対象のdecisionと根拠が確定し、追加採用した分析の原票からの再計算・共通型の図・媒体間の照合が通る。
- **関連**: 生成済み改訂案の目視・販売内容の確定・外部公開は PRODUCT-LP-SHOWCASE-01。既存配信の欠落と古い原典メタの再生成は POPULATION-MUNICIPAL-COVERAGE-01。
- **進捗 (2026-11-25・519d38fffd)**: 総人口 (市区町村) の investigate 3 件のうち、p-02 (通勤者数の分析で居住人口を分母にしない) と p-07 (住宅・土地統計調査と国勢調査に共通年が無い) を exclude に確定した。p-10 は区域の版と分母の突合が未了で investigate のまま。`products:analysis:check` は `.local/data-packs` が無く未確認。

### [POPULATION-MUNICIPAL-COVERAGE-01] 既存配信の一般世帯人員の市区町村欠落と取得表の記録を是正する
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [起票:2026-11-12] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: A710201 の欠落年度の照合

- **証拠**: P-01改訂用に原典0000020201から取得したA710201は2000・2015年とも1,741自治体ある。
- **次・順序**: data-ingesterが既存指標の取得条件と原典メタを照合→修正済みの共通city取得経路で欠落年度・古いmetaを再生成→地域マスタによる全件性と実際の表ID・cat01を検査→既存のR2反映手順へ渡す。別途、recipeの既存configHash互換性を保ったままcitySource単独の変更を検出できる契約を設計・検証する。P-01の入力は再取得済みなのでこの不具合の値で補完しない。
- **停止条件**: 一般世帯/総世帯や日本人/総数の定義が一致しない場合は投入しない。
- **完了条件**: 対象年度の自治体数が原典と一致し、配信メタから正しい表・条件を追跡できる。転出者の欠年は取得または原典欠測の理由を記録する。

### [THEME-SINGLE-CARD-BUNDLE-01] テーマの指標 1 つだけのカードの縦の並びを、数値タイルの格子か表に束ねる
タグ: [UI・UX] [種類:改善] [実行:対話] [検証:npm run validate:catalog --workspace=@stats47/data-configs] [起票:2026-11-13] [領域:サイト] [待ち:判断]

- **観測 (2026-11-12)**: 56 テーマの指標カード 467 枚のうち 342 枚が指標 1 つだけのカード (`metricGroups` の `rankingKeys` が 1 件)。
- **次**: カードの多いテーマ (地方財政・林業・医療・地方の生活サービス) の 1 つで、同じ章の 1 指標カードを 1 グループの `tiles` にまとめる案を作り、オーナーと localhost で見比べる。良ければ同じ規則 (同じ章・単位 2 種まで・5 件以上は table) で他のテーマへ広げる。`tiles` の章には答えの文 (`section-answer.ts`) が出るので、その文面も見る。
- **完了条件**: 合意したテーマで束ね、`validate:catalog` が error 0、テーマ画面の vitest が通り、localhost の画面で確かめたスクリーンショットをオーナーが見ている。
- **禁止**: 合意前に全テーマを一括で書き換えない。
- **棚卸し (2026-11-24)**: forestry-timber で束ねる試作は validate:catalog error 0 だったが、指標カードの数が `minResolvedMetricGroups` を下回り theme-redesign-ratchet.test が 2 件落ちたので戻した。束ねるなら、外すカードのキーを survey-taxonomy-ratchet.json の themeBaselineFollowUps に記録する手順 (survey-linkage-standards.md §3) とあわせて行う。どのテーマで試すかをオーナーと見比べて決める。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 467 枚中 342 枚が 1 指標・試作は検査 error 0

### [KNOWHOW-SUBSIDY-EVIDENCE-01] 有料記事「創業計画書・持続化補助金の売上の根拠を、家計調査 × e-Stat × Claude Code で作る」を 1 本出し、4 週の実売を確かめる
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:商品]

- **位置づけ**: `KNOWHOW-PRODUCT-PILOT-01` のテーマ候補 (E)。売れた唯一の系統 (e-Stat × Claude Code) を、使い道 (計画書の根拠) で切り直す。採否と順番は `SUBSIDY-EVIDENCE-STRATEGY-01`。根拠は `docs/02_実装計画/49_補助金の根拠データとAIノウハウ展開仕様.md` §5・§8。
- **読者**: 自分で申請書を書く創業予定者・小規模事業者 (仕様 §3 の A)。支援者 (B) は反応を見てから別の記事で。
- **中身**: 公庫の創業の手引の式「○km 圏内の世帯数 × 1 世帯あたり消費額 × シェア」のうち、単価の項を家計調査から出す手順。品目の選び方、使う年、52 市に無い地域の扱い (推計と明記)、出典の書き方。同梱はスクリプトと計算シート。世帯数は jSTAT MAP で出す方法を案内する (無料の公式ツール)。芯は操作の手順ではなく「どの統計のどの表を、何年の値で、どう組み合わせるか」。
- **価格**: 500〜980 円の買い切り (note)。データ集の価格の実験とは別の商品として記録する。
- **次 (実行順)**: ① 家計調査の品目別の値の世帯区分 (二人以上の世帯か総世帯か) を統計局の公式で確かめ、掛ける世帯数とそろえる ② 総務省の回答 (2025-10-10 付。参考資料の提供は書類の作成に当たらないとする趣旨) の原文を探して確かめる。見つからなければ、文例・ひな形を載せない設計のまま、商品の説明に「申請書の作成は申請者本人か行政書士」と書く ③ 原稿とスクリプトを作る ④ オーナーの承認後に公開し、4 週の閲覧・購入を販売台帳に記録する。
- **判定 (提案値)**: 続ける = 購入 3 件以上。やめる = 閲覧 300 以上で購入 0。閲覧 300 未満なら導線を足して 1 回だけ 4 週延ばす。
- **停止条件・禁止**: 「採択される」「通る」と書かない。欄にそのまま貼れる文例・埋めるだけのひな形を載せない。制度の回・締切は要領の版と確認日つきで書く (持続化 一般型 第 20 回は 2026-12-15 締切)。note への公開・価格の変更はオーナーの承認と人手のログインを経てから。
- **完了条件**: 4 週の実売 (0 件なら 0 件と、考えられる理由) が台帳にあり、続ける・直す・やめるをオーナーが決めた。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 判定の数値が決まっている・公開は別承認
- **2026-12-04 前提の変更**: ノウハウ商品はキット 1 本が本体になり、この記事は使い道別の単品の 1 つになった。使い道別の単品はキットの判定 (`EXP-015`) が出るまで作らないので、着手はその後 (`KNOWHOW-PRODUCT-PILOT-01` の 2026-12-04 の決定、事業戦略 §4.4)。判定の数値はこのカードと展開仕様 §8 が正本で、事業戦略には写していない。

### [KNOWHOW-FREE-COURSE-ENTRY-01] 無料の入口記事「統計局の講座で Excel でやった集計を、Claude Code で 5 分にする」を出し、有料記事へ流れる数を 4 週測る
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:商品]
- **2026-12-04 前提の変更**: 有料マガジンは止めるので、入口記事の行き先は e-Stat × Claude Code キットにする。

- **起点**: 統計局の「社会人のためのデータサイエンス入門」は累計 23.1 万人で、e-Stat と Excel の手作業を教えている。
- **未検証**: 既存の有料マガジン「公務員の e-Stat × Claude Code 実務ガイド」(1,480 円) は売れたのが 2 件で、この母集団に届いていない可能性がある。庁内で外部の生成 AI を使えない職員が多いなら、読者は講座を受けた個人・診断士・コンサル・研究者・記者の側に寄る。
- **中身**: 講座と同じ題材 (e-Stat の表を落として集計しグラフにする) を、手作業と Claude Code で並べて見せる。所要時間は自分で測った値だけを書く。講座の教材そのものは写さない (題材の種類を合わせるだけ)。末尾で `KNOWHOW-SUBSIDY-EVIDENCE-01` の有料記事と既存のマガジンへ 1 行ずつ案内する。
- **集客**: note の中の検索・推薦が主。stats47 の Claude Code 連載は 28 日 25 PV なので、サイトからの送客は当てにしない (事業戦略 §4.6)。
- **判定 (提案値)**: 4 週の閲覧と、有料記事へ流れた数 (note のダッシュボードの記事別の閲覧で見る)。閲覧 100 未満なら入口として成立していないので、題名と検索語を 1 回だけ変える。
- **停止条件・禁止**: 「稼げる」「誰でも」と書かない。公開はオーナーの承認後。
- **完了条件**: 4 週の閲覧と有料記事への流れが記録され、入口を続けるか・題材を変えるかを決めた。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 費用が小さい・打ち切りの基準がある

### [SKILL-AGENT-RULES-TO-CHECKS-01] skill と agent の定義を、短い規則と機械の検査へ作り替える
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-10] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: 置き場を説明する定義の数え上げ (棚卸し表)

2026-11-10 のオーナーの方針: 文書が古くなったり書きすぎたりして agent の判断が増えるなら、短い規則とテスト・機械の検査で守る。データの置き場は `LEDGER-DB-UNIFY-01` でこの形にした (規則 3 行 + `check-datasets`)。skill (`.claude/skills/**/SKILL.md`) と agent (`.claude/agents/*.md`) の定義は範囲が別なので、ここで扱う。
- **次**: 置き場・形・手順を文章で説明している定義を数え (`LEDGER-DB-UNIFY-01` の移行で `RETIRED` が指した文書が最初の材料)、検査へ移せる規則と、消せる説明を分ける
- **禁止**: 検査を作らずに文章だけを消さない (規則が消える)
- **完了条件**: 対象にした定義ごとに、規則が検査かテストに移り、説明の節が消えている

### [WINDOWS-LOCAL-GATES-01] 会社の Windows PC でだけ落ちる検査を直す (パス区切り・改行)
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-11-10] [領域:管理]

- **証拠 (2026-11-10)**: `apps/web/scripts/lib/__tests__/blog-fullbleed-cli.test.ts` の 2 件が、パス区切り (`\`) を `/` の正規表現で照合して落ちる
- **証拠 (2026-11-10)**: `packages/data-configs/mirror/unit-semantics.mjs` は `eol=lf` の属性が無く、作業ツリーで CRLF になって `preflight:pr` の Unit Semantics Mirror が落ちる (`git ls-files --eol` が `i/lf w/crlf`)
- **証拠 (2026-11-10)**: `apps/admin/tests/unit/agent-models.test.ts` が、期待値 `.claude/agents/broken.md` に対して区切りが逆のパスを返されて落ちる。
- **証拠 (2026-11-11)**: テーマの `evaluate-theme-experiments` の CLI テスト 7 件が、`--import` に Windows の絶対パスを渡して `ERR_UNSUPPORTED_ESM_URL_SCHEME` で落ちる (file URL にする必要がある)。`npm run theme:quality:test` は 551 件中 8 件が失敗し、残り 1 件は preview ゲートウェイの 502 のテスト
- **証拠 (2026-11-11)**: `.claude/scripts/lib/__tests__/data-refresh-scoped-workflow.test.mjs` が、`spawnSync` で `node_modules/.bin/tsx` を起動できず `status: null` で落ちる
- **観測 (2026-11-20)**: `preflight:pr` で 68 中 6 ゲートが落ちた。Year Code Mirror・Unit Semantics Mirror と、pre-commit の `r2-keys:mirror:check` は作業ツリーの CRLF で落ちる (作り直すと中身の差は 0 で通る)。Sitemap / Tag Keys・seo-meta-facts は R2 の公開 URL の取得が `TypeError: fetch failed` (会社のプロキシ)。data-refresh-scoped-workflow のテストも同日まだ `status: null`
- **観測 (2026-11-24)**: マージのコミットの pre-commit で `apps/web/scripts/lib/__tests__/blog-image-render.test.ts` が一時ファイルの削除で `EBUSY: resource busy or locked` (Windows のファイルロック) で 1 回落ち、同じ内容の再実行で通った。同日の pre-commit は 1 回 38 分かかった
- **証拠 (2026-11-12)**: `.claude/scripts/note/__tests__/attachment-dom.test.cjs` の「無料説明文の同名言及を無視し、折り返し段落のDOM先頭を選ぶ」が、生成した式に `keys Home|index($0,h)|startsWith` が無いことの検査で落ちる (読むファイルは作業ツリーで CRLF。差分の無い作業ツリーでも落ちることを段 13 の検証で確認)。Mac (改行は LF) の作業ツリーでも同じ検査で落ちる (2026-11-13 確認)。`.claude/scripts/note/editor-helpers.sh` の `ins_file` に `index($0,h)` が残っているためで、改行コードは原因ではない。Windows の件と分けて、`ins_file` を `attachment-dom.cjs` の式へ寄せるかテストを現状に合わせるかを決める
- **証拠 (2026-11-13)**: `apps/web/src/config/__tests__/gone-blog-publication.test.ts` の 3 件 (「…はslug指定でも旧原稿path指定でも再公開を拒否する」) が、変更の無い本体ツリーでも落ちる (原因は読んでいない)
- **証拠 (2026-11-13)**: `apps/web/src/__tests__/region-page-no-comparison.test.ts` の 3 件が、列挙したパス (`appareaspage.tsx`) を `/` 区切りの期待値と比べて落ちる (CF-CPU-URL-01 の作業中の vitest で観測。触っていないファイル)
- **完了条件**: この PC で `npm run preflight:pr` の該当の 2 ゲートと、`apps/web/scripts`・`apps/admin` の vitest、`npm run theme:quality:test` が通る
- **統合 (2026-11-13)**: `ADMIN-AGENT-MODELS-WIN-PATH-01` をこのカードへ統合した。 (参照: #1258)
- **確認の追加 (2026-11-13・消した `ADMIN-VITEST-TIMEOUT-01` から)**: `apps/admin/vitest.config.mts` の testTimeout と hookTimeout を 120 秒にした (`ce725a765`)。この PC で tsc や dev サーバーと並行して `npm run test --workspace apps/admin` を流し、タイムアウトが 0 件かを確かめる。
- **確認の追加 (2026-11-13・消した `ROOT-TSX-NODE-PIN-01` から)**: この PC の Node は 22.14.0 で、`.mjs` が `.ts` を直接 import すると `ERR_UNKNOWN_FILE_EXTENSION` で落ちる (型の除去が既定で有効なのは 22.18 から)。`.claude/scripts` に約 10 本ある (`ads/build-placement-map.mjs`・`estat/gen-ssds-configs.mjs`・`lib/internal-link-lint.mjs` など)。22.14 を支えるなら tsx 経由にし、支えないなら Node を上げる (オーナーが決める)。ルートの devDependencies への tsx の追加は `7f6f18db0` で済み。
- **観測 (2026-11-14・Mac)**: `attachment-dom.test.cjs` の 1 件は Mac でも落ちるので、Windows 固有ではない。
- **再観測 (2026-11-15・R2 Stage 3 batch B)**: `node --import tsx --test .claude/scripts/note/__tests__/attachment-dom.test.cjs` の同じ 1 件が `ERR_ASSERTION` (`/keys Home|index\(\$0,h\)|startsWith/` に一致) で失敗。
- **再観測 (2026-11-20・Mac)**: 同じ 1 件が同じ assert で失敗 (note のテストを packages へ移す作業中に確認。) (参照: d3ce3bac09)
- **進捗 (2026-11-24・2782b6684)**: ins_file を attachment-dom の式へ戻し、パス区切りに依存する 2 本のテストを直した。残り: note エディタでの ins_file の実地確認、admin と web/src のテスト、CRLF の 3 ゲート、spawn の件、Windows での確認。
- **進捗 (2026-11-25・630386cf4)**: `.gitattributes` に `*.mjs *.cjs *.mts *.cts` の `eol=lf` を足し、`apps/web/postcss.config.mjs` を LF にし、tsx の起動を `node --import tsx` に、agent-models のパス比較を `/` にそろえた。残り: Windows 実機での確認 (全件未実施)、`gone-blog-publication.test.ts` と `blog-image-render` の EBUSY、`apps/web/src` のテスト。
- **統合 (2026-11-30・WINDOWS-LOCAL-TEST-FAILURES-01)**: Windows の手元でだけ落ちるテスト 4 種 (時間切れ・一時パス長・空の snapshot・agent-models のパス区切り) も、このカードで CI と同じく通す。完了条件は「Windows で当該のテストと検査がすべて通る」

### [PRODUCT-LP-SHOWCASE-01] 商品の LP (サイトの商品ページと note の記事) を、1 つの画像指定から全商品へ作れる仕組みとゲートにする
タグ: [収益化] [種類:改善] [実行:対話] [検証:npx tsx apps/web/scripts/generate-product-storefront.ts --check] [起票:2026-11-10] [領域:商品] [待ち:ログイン]

- **済み**: 全14商品の固定販売版LPを本番に出し (PR #1252・#1258、main `0e07839fb`)、本番14LPと画像59枚のSHA256を台帳と照合した。
- **オーナー決定 (2026-11-12)**: PRICE-DATA-PACK-2026-11 による表示変更の保留を解除した。実験のstatusと価格は変えず、公開時に表示変更日を記録して価格効果の比較と混同しない。
- **残り (実行順)**:
  1. note更新: Windowsでは通信フィルターがHTTP 503を返し、別環境は今は無い (11-13 オーナー回答)。許可された環境で、既存添付を保持して分析ZIPを追加し、価格不変・有料本文保全・添付の非露出を確かめて共通release CLIへverification JSONを渡す。無料部分14本の初稿反映と、公開中の添付と固定納品版の照合も行う。添付は1日10回までで、制限が出たら翌日に回す。
  2. 保存原稿の古い価格 (P-01〜P-12) を現公開価格に同期し、private R2へ再保存する。
  3. P-01改訂案 (`products.landings` の `analysisRevision`、`products:analysis:build` / `check`) は、Excel実機確認、現行134指標版との同梱か差替えと価格の決定、改訂ZIPと原稿の非公開保全、オーナー承認後の販売版公開の順に進める。5商品の改訂案も実機と目視で確かめる。
  4. 仕組み: `figure-specs.json` に `section`・`alt`・節の `lead` を持たせてSchemaで固定し、公開してよい部分のgit写しから `generate-product-storefront.ts` が `showcase` を導出して `STANDALONE_NOTE_PRODUCTS` の手書きを消す。画像は `push-exact-r2-assets.ts --manifest` でsha256一致分だけ置き、showcase全URLのGET検査 (200・image/png・sha256) とLPの無い商品の縮小専用上限を足す。
  5. CDNの404記憶を避けるため、置く前に公開URLを読まず、不一致なら `gh workflow run purge-cdn.yml -f prefix=app/products/<slug>/showcase` で消す。この手順を `/build-data-pack` のE2と `note-image-assets.md` に書く。
  6. 許可された環境で `C:/tmp/stats47-population-research` と、Temp配下の `stats47-theme-product-check-20261113`・`stats47-product-release-20261113` だけを削除する。`.local/data-packs/P-01/analysis-20261112` は保持する。
- **停止条件・禁止**: 納品実物と説明が合わない商品は PRODUCT-PACK-CONTENT-MISMATCH-01 で解消するまで公開しない。R2書き込み・CDN消去・note更新・本番デプロイはそれぞれオーナー承認を取る。型の台帳に無い図を載せない。改訂案を販売版へ自動昇格せず、既存固定版を上書きしない。Office実機未確認を合格扱いしない。制限や削除拒否を別経路で回避しない。Kindle 13件は対象外。
- **完了条件**: 全14件のnote確認とpublished台帳・公開LPの作成例が一致し、本番画像が表示される。サイトとnoteの見本が同じspecから作られ、手書き `showcase` が0件、見本全URLのGET検査が通り、LPの無い商品の上限が0、`maxUntypedProductArticles` が下がっている (PRODUCT-SAMPLE-TYPED-01 を統合)。関連: PRODUCTS-PAGE-CONTENT-01。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: この Mac で実行できるかの確認が前提

### [BLOG-KAKEI-PUBLISHED-FACT-FIX-01] 公開済みのビール系の記事 2 本に、出典と合わない記述がある
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-09] [領域:サイト]

- **事象 (2026-11-09、下書き `beer-happoshu-liquor-tax-steps-household-response` の書き手が照合で発見)**: ① `blog:beer-vs-happoshu-shift` は「新ジャンルは家計調査で別区分」と書くが、統計局の品目分類では発泡酒の品目 (3X7) に新ジャンルを含む。
- **次**: ① 統計局の家計調査の品目分類 (用語の解説・収支項目分類) と国税庁の酒税の資料を取得して、2 本の該当箇所と照らす ② 誤りなら `/blog-revise-fix` で直し、critic を通す。
- **完了条件**: 2 本の該当箇所が公式資料と一致するか、記事の値の根拠が本文に書かれている。
- **進み (2026-11-09)**: 2 本とも誤りと確かめ、直した改稿を `contents/blog/<slug>/` に用意した (新ジャンルは品目 3X7 に入る。酒税は 350ml 換算 54.25 円・財務省 d08 と国税庁の手引き。2026 年 10 月の一本化は実施済みの時制へ)。同時に `blog:household-spending-before-after-inflation` (`BLOG-ENGEL-VALUE-MISMATCH-01`) も直した。3 本とも gate blocker 0・factual exit 0・critic PASS。公開 (published のまま develop へ push) で反映する。
- **残り (審査は通ったが残る指摘)**: ① (2026-11-09 済み・オーナー判断で題を本文の結論に合わせた。critic PASS・develop へ push 済み) ② household のコーヒー豆相場「約2倍」に出典が無い ③ household のビール値 (2019=10,720 / 2024=12,934) が beer-peak (0003343671 の月次合計 10,721 / 12,933) と 1 円ずれる (表の違いか丸めか未確認) ④ beer-vs-happoshu の焼酎との比較が一本化後も成り立つか未確認。
- **移した残り (2026-11-24・旧 PRODUCT-SALES-READINESS-01)**: K-S1-01 のレビューで見つかった誤りが公開ブログ 9 本に残る (real-disposable-income-reversal / heating-cost-vs-disposable-income / per-capita-income-gap / savings-balance-gap / engel-coefficient-prefecture-ranking / household-spending-prefecture-gap / communication-cost-burden / expenditure-structure-comparison / black-tea-income-gap)。`.local/kindle-books/K-S1-01/v3-20260919-r3/review-r1-findings.md` の before/after を must-fix として `/blog-revise-fix` で直す (図: savings-ranking を 2019 年 financial-assets-balance に、income-summary-findings の見出し「約200万円」→「約20万円」)。
- **移した残り (2026-11-24・旧 BLOG-ENGEL-VALUE-MISMATCH-01)**: エンゲル係数の系の記事 (用途分類) と食料の構成比 (品目分類) で、同じ年の値が 3 通りある。どの記事がどちらの分類を使うかを並べ、本文に分類を書く。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開・R2 正本の上書き。理由: 3 本とも gate blocker 0・critic PASS
- **②③ (2026-11-30・9a758a942・審査 PASS・公開待ち)**: household-spending-before-after-inflation のコーヒー豆の「約2倍」を、全日本コーヒー協会の表 (財務省の貿易統計) の生豆の輸入単価 2020 年 289 円/kg → 2024 年 677 円/kg (約 2.3 倍・円建て) へ置き換えた https://coffee.ajca.or.jp/pdf/data-gc-yunyuryou-tanka2024.pdf 。ビールの値 (2019=10,720・2024=12,934) は年次表 0004023605 と一致し、ずれていたのは beer-peak-month-july-to-december 側の月次表の合計 (1〜2 円の丸め)。注記を足した。残り: beer-peak の年間値を年次表へ直すか決める。household のアイス・焼肉・中華そば外食の原因の説明 3 件に出典が無い (critic の SHOULD)
- **追補 (2026-11-30)**: household-spending-before-after-inflation には対象外の出典の無い数値 (実質賃金・15.3 万円の負担の試算・2 万品目の値上げ) が残る
- **2026-11-30 公開**: 8 本 (家計・ビール・エンゲル・実質可処分所得・光熱費・費目構成・市区町村の人口) の修正を審査 PASS で公開した。**審査の MAJOR で残した直し**: expenditure の「ある費目の割合が高い県では他が下がる」は言い過ぎ (大阪は民生・商工・衛生の 3 つが上位)。beer-vs の「発泡性酒類が 155,000 円」はその他の発泡性酒類の 100,000 円が抜ける。heating の「二重の不利」は指す先が無い。engel は食文化が原因という断定が別の箇所に残る。直した範囲の外の古い誤り: real-disposable の物価地域差指数を県庁所在市の値としている (指標定義シートも同じ誤り)、household の比率の変化を 1 世帯 15.9 万円に換算、engel の群馬を低い・近畿は一様に高いとする (奈良は平均未満)

### [MUNI-THEME-INDEX-STAGING-01] 市区町村×テーマのページを、人口の多い市から段階的に検索に出す
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-11-09] [領域:サイト]

- **決めてあること (2026-10-31 オーナー決定)**: 市区町村×テーマのページ (`/areas/県/cities/市/テーマ`、約 45,900) は最初 noindex・サイトマップ外で、人口の多い市から段階的に検索に出す。
- **次**: ① 最初に出す市の範囲 (人口の閾値) と 1 回の件数を決める ② その範囲だけ index・サイトマップへ入れる ③ 4 週の登録数と表示を記録してから次の範囲へ広げる。
- **停止条件**: 本番反映はオーナー承認の後。中身の薄いページ (値が少ない市) を検索に出さない。
- **完了条件**: 最初の範囲が検索に出て、4 週の登録数と表示が記録されている。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 30 万人以上の 85 市 (約 2,300 ページ) から / 本番反映

### [PAGE-QUALITY-ERRORS-01] ページ品質の週次監査の error 164 件を種類ごとに減らす
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-11-08] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 件数最大の 503 (94 件) の原因の特定

- **観測 (2026-11-06 の監査・Issue #1014)**: 対象 9,400 URL で error 164・warning 4,303 (HTML/RSC 肥大化・DOM 過剰・リンク重複・広告重複・構造化データ・画像切れ)。前の受け皿カード `PAGE-QUALITY-ERROR-BACKLOG-01` は既に無い。
- **次**: 管理画面 `/site/page-audit` で error を種類別に数え、件数の多い 1 種類から原因を直す。
- **進捗 (2026-11-25・5014b5b91)**: 2026-11-20 の全件で error 248 (http_status 96 うち 503 が 94・broken_images 90・duplicate_link_ratio 54・console_errors 6・page_errors 2)。`/geo/datasets/*` 50 件のリンク重複 (モバイルの開閉と右レールが同じ一覧を二重に描画) を直した。デプロイ後の監査で減ったかを確かめる。残り: 503 の 94 件 (`/areas/*/household-food-spending` と `/ranking/*`。再取得は 200 だが 7〜14 秒かかる)、画像切れ 90 件、`/themes`・`/japan`・`/category/energy`・`/category/ict` のリンク重複率 0.3 超 (原因未調査)。`geo-analysis-standards.md` の「狭い画面は本文上部の開閉式一覧」の記述が今回の変更と食い違うので直す。
- **完了条件**: error が 0 になり、Issue #1014 が自動で閉じる。
- **内訳 (2026-11-30・R2 `state/page-quality/latest.json` の 11-28 の監査)**: error 129 (11-20 の 248 から減少)。broken_images 90 (すべて blog-article)・html_bytes 14・503 は 11 (94 から減少。県の household-food-spending 10 と themes/education-culture)・console_errors 4・duplicate_link_ratio 4・page_errors 2・dom_nodes 2・-1 1・rsc_bytes 1。**画像切れ 90 件の原因**: 図ごとに暗い表示用の `-dark.svg` を併せて出し (`ResponsiveArticleImage.tsx`・`resolveDarkChartSource`)、暗い版の無い図は読み込みに失敗してから明るい版へ戻す設計。R2 に暗い版の無い図で 404 が出る (例: sme-business-sentiment-regional-gap の 3 枚、rice-spending-quantity-gap-2025 の 1 枚。明るい版は 200)。**次 (判断)**: (a) 暗い版の無い図を作り直して R2 へ出す、(b) 暗い版の有無を記事の図の台帳から引き、無い図では暗い用の img を出さない。(b) なら R2 を触らずに 404 を 0 にできる
- **2026-11-30 の是正 (オーナー判断 (a)・run 46345326627)**: 画像切れの 90 記事のうち 85 記事の図を `regenerate-blog-svgs.yml` で描き直して R2 へ出した (候補 1,354・上げた 1,154・Workers のキャッシュを purge)。本番で 85 記事の SVG を全件 GET すると、残る 404 は 13 記事の 24 枚 (depopulation-area-medical-facilities household-spending-before-after-inflation international-cooperation-volunteer-map population-migration-tokyo-concentration precipitation-snow-regional-gap prefecture-salary-gap-career prefecture-salary-remote-gap public-phone-count-gap purchasing-power-adjusted retail-establishments-by-prefecture temperature-extremes-map vacant-house-crisis)。どれも data JSON が旧い形 (`上位5・下位5` の手書きの data。例: prefecture-salary-gap-career/software-engineer-rankings.json) で、型の生成器が暗い版・mobile 版を作らない。**外した 5 記事**: Kindle の図の校訂 (`figure-corrections.json`) と重なる 4 記事 (industrial-water-manufacturing-nexus・fiscal-health-50years-trend・per-capita-income-gap・inbound-by-nationality-regional-preference) は BLOG-FIGURE-REDRAW-REGRESSION-01 で校訂を外すのと同時に描き直す。manufacturing-aichi-dominance は散布図 `fetched-employees-scatter.json` に source.json が無く描き直しが失敗する。**次**: 13 記事の data JSON を統一 schema (`blog-data-schema.md`) へ移して描き直すか、暗い版の無い図では暗い用の img を出さない (案 b) を併用するかを決める
- **統合 (2026-11-30・SITEWIDE-DUPLICATE-LINK-RATIO-01)**: duplicate_link_ratio の error 4 件は 11-30 に直した (66882b5fc・本番反映待ち)。設計どおりの重複 (共通ナビ・狭幅の代替 UI・図ごとの出典) を指標から分けるかは未判断。県のナビ (PrefectureNavigator) の地図と一覧の二重リンクが warning を押し上げる
- **(SITEWIDE-DUPLICATE-LINK-RATIO-01) 2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 指標は変えず error 4 件だけ直す / なし
- **観測 (2026-12-05・W48 週次レビュー)**: `data/page-quality/metrics/ui-review-latest.json` が 2026-11-20 のまま更新されず、読んだ切り出しは 8/208。ページ UI の週次確認は W48 で判定不能。

### [BLOG-PHOTO-ROLLOUT-01] ブログの写真風の絵の残りとテーマの画像を片付ける
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run test:image-pipeline] [起票:2026-11-07] [領域:サイト]

- **状態 (2026-11-07)**: 公開 848 本のうち 845 本を写真風 (`blog-photo-v2`) で main と R2 へ反映した。
- **残す 3 本**: `abortion-rate-prefecture-gap`・`early-neonatal-deaths-prefecture-gap`・`international-cooperation-volunteer-map` は旧来の絵のまま。題材に合う絵を決めてから差し替える。
- **未確認**: 人が全件を見ていない。Codex の一次判定だけの絵が大半で、主題と遠い絵が約 15 本ある。週次修復 (2026-11-14) の後も写真のまま残るかを確かめる。
- **テーマ 56 件**: 経路の登録と一覧カードの実装が先。規約の既定「カード画像は作らない」の変更が要る。
- **別件**: `.claude/scripts/themes/__tests__/tsunami-evacuation.test.mjs` が `data/metrics/*` を拡張子なしで読めず失敗し、push 前の検査を止める。
- **完了条件**: 3 本とテーマの扱いが決まり、週次修復の後も 845 本が変わらない。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 845 本は反映済み・残り 3 本

### [RANKING-CARD-WEBP-UNUSED-01] ランキングカードの WebP 4,918 枚の読み手を確かめ、不要なら生成と週次修復を止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:grep -rn "rankingThumbnailKeys" apps packages] [起票:2026-11-06] [領域:サイト] [待ち:判断]

- **済み (2026-11-14・990e1d6b9)**: 読み手を確定した。 (参照: 15248a33e1)
- **残り (判断)**: (a) R2 の `app/ranking/<key>/thumbnail-{light,dark}.webp` と `thumbnail.json` 約 4,900 枚を削除するか。推奨は、R2 のアクセスログで 2 週間ほど外部からの取得が無いことを確かめてから削除する (根拠: コード上の読み手は無いが、外部サイトの直リンクはリポジトリからは見えない。保管費用は小さいので急がない)。(b) 経路 `ranking-card-motif` を続けるか取り下げるか。推奨は取り下げ (根拠: 絵を載せるカード画像の表示面が無く、反映の前提になる計装の対象も無い)。続ける場合は、表示面を先に決める。(c) `OGP-RANKING-CARD-BLOG-REPAIR-01` の ranking 分は、生成を止めたので閉じる。
- **完了条件**: オーナーが (a) と (b) の方針を決め、(a) で削除と決めた場合は R2 の該当キーが 404 になり、(b) で取り下げた場合は `config/image-generation-routes.json` の `ranking-card-motif` と `data/ogp/ranking-card-motif-trial.json` と ogp-image-standards.md の該当節が外れている。
- **オーナー決定 (2026-11-24)**: 推奨どおり (a) R2 アクセスログで 2 週間外部取得が無いのを確かめてから削除、(b) 経路 ranking-card-motif を取り下げ を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: R2 のアクセスログで外部取得の有無を 2 週間見る。実行 (R2 の削除) はオーナーの承認の後
- **(b) は済み (2026-11-24・a2e213f57)**: 経路 `ranking-card-motif` を `config/image-generation-routes.json` から外し、`data/ogp/ranking-card-motif-trial.json` と `ogp-image-standards.md` の「ランキングカードの絵」の節を消した。残りは (a) R2 の約 4,900 枚の削除で、2 週間のアクセスログの確認とオーナーの承認の後。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の削除。理由: 11-24 オーナー決定で (a)(b) 採用・(b) は完了

### [MUNI-SIZE-RANKING-01] 1事業所あたり出荷額の市区町村ランキングを作る
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-06] [領域:データ] [待ち:承認]

- **起点**: M01 の結論の中心の指標なのに、市区町村ランキングが無い。
- **やること**: ① 出荷額 (2023 年) と事業所数 (2024 年) の年のずれを許すかを決める ② 市区町村の値の作り方を `.claude/rules/metric-config-standards.md` の多段依存に沿って決める ③ R2 へ生成して公開する (本番の反映はオーナーの指示で) ④ 記事の案内を足す。1 人あたり出荷額の市区町村ランキングも同じ手順で判断する。
- **完了条件**: 問いの詳細の市区町村の欄にリンクが出て、本番で開ける。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 年のずれは許さず、事業所数の 2023 年があるかを確かめてから作る / 本番反映
- **2026-11-30 の確認**: 公開 R2 の manufacturing-establishments/cities.json は 2021〜2024 年 (45,903 行) で、2023 年がある。出荷額 (2023 年) と同じ年で割れる。指標の定義は 11-30 に着手
- **2026-11-30 の定義 (2351d8dbb)**: `manufacturing-shipment-amount-per-establishment-city` (出荷額 C3401 ÷ 事業所数 C3403、同じ年だけ・2021〜2023 年・百万円・isActive false) を足した。計算型の生成器を市区町村 (cities.json) に広げた (都道府県の出力は不変・テスト 4 件)。公開 R2 を読む dry-run で 2023 年 1,839 市区町村・中央値 811.4・上位は和木町・直島町・田原市、札幌市 638,286 ÷ 1,287 = 495.9 と一致。残り: ① sync-snapshots の calculated-stats で cities.json を作る ② isActive を true にして市区町村の台帳に published を足す ③ municipality-ranking ④ ranking-publisher で公開 ⑤ M01 の記事から案内。監査 (m) は市区町村だけの計算型の年の範囲をまだ見ない

### [CONTENT-TYPE-FIT-01] 型に合っていない記事の処置を決めて反映する
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [検証:npm run content-types:check] [起票:2026-11-06] [領域:サイト]

- **起点**: 2026-11-06 に全コンテンツを 4 型へ振り分け、機械の止めとルールを入れた (`.claude/rules/content-type-standards.md`)。
- **決定済み (撤去 3 本・実行待ち)**: `annual-sunshine-duration-vs-auto-liability-insurance-amount`・`shumai-consumption-expenditure-vs-jr-freight-shipment`・`road-length-per-km2-vs-residential-building-starts`。残す決定は 3 本。
- **やること**: ① 撤去 3 本の実行をオーナーに確認し、`GONE_BLOG_SLUGS` の手順で反映する (本文は `archive-blog-articles.mjs` で退避してから) ② 統合 9 本・書き直し 23 本の処置を決め、`decisions` に書く ③ note の用途別商品とサービスの型 (題名から仮置き) を確定する ④ URL の規則で参照型にした 420 本のうち、題名に「なぜ」を含む 187 本を参照型のままにしてよいかを確認する ⑤ 2026-10-28 以降に公開した相関の記事は、計測が 28 日を超えた週の `content-types:fit` で改めて判定する。
- **完了条件**: `/site/blog`が 0 件で、決定が台帳にあり、note の仮置きが確定している。
- **追補 (2026-11-22)**: `check-content-types` が「個別の指定の宛先が無い」6 件を出す (blog: general-hospital-bed-occupancy-rate・inpatient-rate-aging-burden・software-engineer-income-gap・telework-gap-tokyo-6x・total-fertility-rate・wheat-flour-consumption-food-culture-gap)。pre-commit は通る (warning)。指定を消すか宛先を足す。
- **進捗 (2026-11-24・a092b10e4)**: 宛先の無い個別指定 6 件を外した (6 本とも記事台帳で gone・転送済み)。`content-types:check` の宛先なしは 0 件。撤去・統合・書き直しの処置は判断待ちのまま。
- **2026-11-30 オーナー判断 (判断表)**: 実行。理由: 決定済み・実行待ち

### [ANALYSIS-CYCLE-01] 問いの分析・図・記事・審査・公開後の評価を、視点の層で自動に回す
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run issues:check] [起票:2026-11-06] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 値が 1 つだけの図を止める機械検査

- **設計**: `analyses.json` に工程の状態と視点の台帳を持ち、視点の層 (問いの固定・データの定義・分解・頑健性・基準比較・反例と地理・言えないこと・図の読み方) ごとに「結果」か「対象外の理由」を必須にする。結論を見ない点検役が先に確かめる項目を出し、機械で止められる項目は検査へ移し、公開後の計測を問いの台帳へ戻す。
- **済み**: `analysis-viewpoints.json`・`npm run analysis:check`・`analysis-critic`・実行役 `npm run analysis:run` (`/run-analysis`) を入れ、M01・H01 を最終審査の手前まで通した。
- **次 (順に)**:
  1. 図の割り当てを「主張 1 件に 1 枚」から「読者が 1 枚で読む比較ごとに 1 枚」へ変え、値が 1 つだけの図・同じ行を分けた図を機械で止める。頑健性の確認は 1 枚にまとめる (試行で数字 1 つの棒が 18 枚並んだ)。
  2. M01 の分析スクリプトを付加価値まで広げ直す (付加価値を主にする方針はオーナー決定)。再現すべき値: 人口 3 万人以上 754 町、付加価値の段差の人の厚み 88.8/68.0/75.1、一番上の段差の 95% の幅 67〜82、全体の分散 70.5/12.1/17.3、付加価値率の中央値 0.21、全規模センサスと 2024 年の比 1.74/1.10、1980→2020 の順位相関 0.70 と上位残留 116/182、2000→2023 の事業所 0.67 倍と出荷額 1.12 倍、3 万人未満 850 町の 70.3/68.4/65.0。町ごとの行も出力に持たせる。1980・2000 の出荷額は合併前の行で県の合計の検算が 1.9〜3.1% ずれるので別名で読む。
  3. `npm run analysis:run -- --analysis analysis:M01-factory-size --plan-figures --rewrite --direction "主な物差しは付加価値..."` で改稿の小包を作り article-writer へ渡す。
  4. 公開済みの M01・H01 の台帳の工程を `published` にする (11-07 に本番 200 を確認済み)。
- **残りの穴**:
  - `regenerate-blog-svgs.yml` を `dry_run=false` で流すと、`chartType` を持つ分析の図 (`-lines.json`・`-scatter.json`) の 4:5 の図が旧形式で上書きされうる (コードの読み取りで確認・未実行)。生成器が `data-image-template` 付きの図を飛ばすようにする。
  - 賃貸用など空き家の種類別の率の分母を指標定義に宣言する (賃貸用とその他の合計が空き家率を超える町が 10 ある)。
  - 散布図に、曲線の関係を示す区分ごとの中央値の線を足せるようにする (H01 の賃貸用以外の図)。
  - 新しい問いから台帳の行と spec を作る工程が無い。分析スクリプトを Codex が新規に書く経路は未検証。NotebookLM の経路 (`--notebooks`) は未実行。1 次審査の Codex は 1 回 30〜40 万トークン (キャッシュ込み) で、読むファイルを絞れば減らせる。反証の必須試験を複数の問いで測る (fixture `__tests__/fixtures/m01-before.json`)。
- **止まる場面**: 設計の確認・公開の判断。
- **完了の判定**: 新しい問いが、人の指示なしで下書きと審査まで進み、`published: false` で止まる。M01 の失敗を再現した入力で、書く前に止まる。
- **進捗 (2026-11-25・b9ee463249)**: M01・H01 の工程を `published` へ進めた (本番の 2 ページが 200)。残り 1〜3 と `evaluated` への進行は未着手。
- **次 1 の機械検査 (2026-11-30・67b558fc5)**: `analysis-cycle-core.mjs` に `FIG-SINGLE-VALUE` (棒の図が描く値が 1 つだけ) と `FIG-SPLIT-ROWS` (同じ分析の棒の図が同じ行・分類・単位を分けて描く) を足した。図の工程以降で止まる (analysis のテスト 90 件通過、analysis:check・issues:check とも pass。M01・H01 は掛からない)。残り: 図の割り当てを「比較ごとに 1 枚」へ変える本体。M01 の図 3 枚は台帳に `chart` が無く検査の対象外なので、割り当てを直すときに `chart` を必須にするかを決める

### [H01-VACANT-ARTICLE-PUBLISH-01] H01 と M01 の記事を公開し、図の台帳と X の下書きを進める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:npm run issues:figures] [起票:2026-11-06] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 図 2 枚から X 用の画像を作る

- **起点**: 記事 `vacant-houses-population-decline` と `manufacturing-strength-factory-size` は `contents/blog` に `published: false` で入っている。
- **済み (2026-11-15)**: 2 本は本番で公開済み (HTTP 200)。
- **次**: X の下書き 1195・1196 はオーナー承認済み (2026-11-15) だが、画像が未作成で管理画面の段階は「画像準備待ち」。図 `M01-gap-steps-bars`・`H01-vacancy-rate-trend` から X 用の画像を作り、`assets` に記録してから予約へ回す。`H01-vacancy-rate-trend` の行き先 `municipality-ranking:vacant-housing-ratio` (planned) は、ページに図を置くかを決める。
- **完了条件**: 2 本が本番で公開され、`issues:figures` の記事の行が消え、X の投稿の状態が台帳と一致している。
- **2026-12-09**: X の投稿を止めたので、X の画像と予約 (下書き 1195・1196) は SNS の再開まで進めない。残るのは図の台帳 (`issues:figures`) の行だけ。

### [NOTE-PLAYWRIGHT-DIALOG-CRASH-01] note 公開中の Playwright 起動スクリプトがダイアログ処理の競合でブラウザごと落ちる
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-11-05] [領域:チャネル] [待ち:ログイン]

- **済み (2026-11-14・0905a8308)**: 専用プロファイルを CDP 付きで起動する `.claude/scripts/note/launch-note-cdp.mjs` を足し、`Page.handleJavaScriptDialog: No dialog is showing` だけを無視してほかの例外では終了するようにした。
- **残り**: ① オーナーが note の題名なしの下書き `n0ae79d01a60b` と `nbb8ef52bd1ff` を削除する。② 次に note を公開するとき、`node .claude/scripts/note/launch-note-cdp.mjs` で起動して `NOTE_BU_CDP` を付けて公開し、起動スクリプトが最後まで終了しないことを確かめる (実際の専用プロファイルでの起動はログインが要るので未確認)。
- **止まっている理由**: どちらも note へのログインが要り、下書きの削除はオーナーの操作である。
- **残り (追補・2026-11-14)**: `.claude/scripts/note/note-publish-lib.sh` の 8 行目の `NBU()` は Profile 5 を固定で開き `NOTE_BU_CDP` を読まないので、`publish-kakei-one.sh` が使う `np_install_publish_guard` と `np_update_published_hashtags` は、CDP で起動した専用プロファイルではなく Profile 5 を操作する。
- **完了条件**: 2 本の下書きが note の下書き一覧に無く、launch-note-cdp.mjs 経由の公開が 1 回、ブラウザの終了なしで終わり、その公開の報告に `PUBLISH_RECORD: pushed <sha>` の行がある。
- **進捗 (2026-11-24・2ee65602e)**: NBU() が NOTE_BU_CDP を読むようにした (偽の browser-use で両方の分岐を確認)。残りは専用プロファイルでの公開 1 回と下書き 2 本の削除で、どちらもオーナーと note へのログインが要る。
- **2026-11-30 (オーナー指示)**: note のログインを専用プロファイルと refresh-session の保存済み state (キーチェーン) に一本化する。`launchContext` が `.local/playwright-note-state.json` を読み込み、Profile 5 に依存する公開・更新・カバー・指標の経路をなくす。実装は branch `wave2/note-auth` の担当が作業中

### [ISSUE-LEDGER-TOP10-01] 問いの台帳から、最初に記事にする10本を選ぶ
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [検証:npm run issues:check] [起票:2026-11-05] [領域:商品]

- **起点**: `data/content/issues.json`（大きな問い 169・小さな問い 9。）
- **次**: ① 需要・答えが出る・意外性・更新性の4基準で上位10本に絞る（候補: H05 H11 A01 A10 D01 D12 D13 D03 B01 B02 B03 A12 C02 F10 F08 I09-1 H13 H14 I14 I08 J04 J09 J10 H01 M10） ② 選んだ問いの `dataNote` の統計が実在し、市区町村まで取れるかを1本ずつ当てる（台帳作成時は未確認） ③ `STRATEGY-DATA-PRODUCT-FIRST-01` と整合させる（問い記事＝入口、作り方・加工データ＝出口）
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 統計の実在の確認は読み取りだけで先にできる

### [ISSUE-COVERAGE-GROW-01] 棚卸しで「紐づかないが読まれている」ページに問いを足し、「読まれていない」ページの扱いを決める
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [検証:npm run issues:coverage] [起票:2026-11-05] [領域:商品]

- **起点**: `npm run issues:coverage`（2026-W40〜W43 の GSC と突き合わせ）。公開 4,372 ページのうち、紐づかないが読まれている 1,550
- **進み具合 (2026-11-05)**: 検索語と読まれているページから 20 本、白書 (NotebookLM の引用つき) から 6 本を足し、重なる 4 本は `C12`・`D13`・`F17`・`B12` へ検索語と根拠を移した。問いは 204 本、読まれているのに紐づかないページは 1,502。検索語の残りは `npm run issues:candidates` で見る。
- **次**: ① 読まれているのに紐づかないページの上位から、GSC の検索語を `queries` に持つ小さな問いを足す（最大のまとまりは家計調査の品目で、大きな問い K01〜K03 の下に入る） ② 上からの大きな問いを NotebookLM で白書から拾う（クラウドの環境は gh の認証が無く呼べないので Mac で） ③ 読まれていない 1,808 ページ（ranking 890・municipality-ranking 643・blog 226 ほか）を、統合・転送・検索除外・そのままのどれにするか本人が決める。自動では消さない
- **進捗 (2026-11-25・8bdd5e223)**: ① 家計調査の品目に小さな問い 10 本 (K01〜K03 の下。検索語は GSC 2026-W43〜W46 の実在文字列だけ) と記事への関係を足した。問い 292→302、紐づかないが読まれている 1,900→1,889。残り: ① の続き、②、③。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: ③ は当面そのまま、① は上位から問いを足す / なし

### [CONTENT-PUBLIC-WORKS-FISCAL-01] 「公共事業は無駄か」を、都道府県の土木費・普通建設事業費と財政指標の関係で確かめて記事にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-07] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 財政指標が e-Stat で取れるかの確認

- **起点**: issue [#1245](https://github.com/uruhayato373/stats47/issues/1245)（切り口・一次資料）。
- **確かめる関係（どれも未検証の仮説）**: ① 1人あたり普通建設事業費 × 財政力指数（財政力が弱い県ほど高い） ② 1990年代の普通建設事業費 × 今の実質公債費比率・将来負担比率（時間差のある正の相関） ③ 経常収支比率 × 土木費の構成比（負の相関） ④ 地方交付税への依存 × 普通建設事業費（正の相関）。面積あたりの値も並べ、面積・地形という共通の原因と見分ける
- **次**: ① 財政指標（財政力指数・実質公債費比率・将来負担比率・経常収支比率）と目的別歳出の土木費が都道府県別・年次で取れるかを、e-Stat の社会・人口統計体系と総務省「地方財政状況調査」で当てる ② 1990年代まで遡れる系列を確かめる ③ 取れた分で散布図を作り、記事の軸を1本に絞る（第一候補: 1990年代の1人あたり普通建設事業費 × 今の実質公債費比率）
- **注意**: 災害の年（東日本大震災後の岩手・宮城・福島など）は外れ値になるので複数年の平均で見る。都道府県の決算だけでは市町村の道路・下水道が抜ける。相関を因果として書かない
- **完了条件**: 仮説①〜④の判定（支持・棄却・データ不足）を根拠のデータと一緒に issue #1245 に残し、記事を1本公開する

### [STRATEGY-SSOT-ALIGN-4X3-01] 事業イシューマップと食い違う stats47 の SSOT・agent・スキル・台帳を直す（85 件）
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run docs:check] [起票:2026-11-05] [領域:戦略]

- **済み (2026-11-14・9709cca3b)**: 群 J のうち、`01_プロジェクト定義.md` (2 か所) と `02_事業戦略.md` の AdSense の状態を「2026-10-11 に再開済み」に改め、`02_事業戦略.md` §6 の表の旧 ID を `NOTE-FISCAL-PEER-SALES-01` に直した。 (参照: `c5e9ee3a1`)
- **依存**: 次の 2 点はオーナーが vault で決める。決まるまで群 D には触らない。(a) 境界の案「統計が無くても成り立つ記事は kazu-note。サイト運営・開発のノウハウは売らない」。(b) kazu-note を収益の面にするか、物語の入口に戻すか (公務員ノートの判定日 12-10)。
- **注記 2026-12-01**: kazu-note は断酒・筋トレ・登山の軸に変わり、公務員ノートは終了（vault の 20261201_decision_kazu-noteは断酒・筋トレ・登山を軸にする）。633 の境界案は採らない。
- **済み (2026-11-14・退避した作業 rescue/kdp-product-wip-20261114)**: 群 A のうち、本線 (行政実務向け商品) をやめた決定に合わせて `02_事業戦略.md`・`project_monetization_contract.md`・`MEMORY.md`・`02_事業戦略.md` の参照を直した。
- **残り (判断不要・todo の編集)**: 群 J の残りとして、backlog の `MUNI-DATA-PRODUCT-PILOT-01` の「note の売上 2 件」を販売実績の台帳の件数に合わせ、`.claude/todo/improvements.md` の `NOTE-FISCAL-PEER-SALES-01` の比較の設計がイシューマップの見方 (ノウハウ型に近く、教科書型の販売の検証にはならない) と矛盾しない書き方にする。
- **残り (判断)**: ① `02_事業戦略.md` §4.6 の表の「AdSenseは§3.1の再開手続き（`ADSENSE-RESTART-01`）」と `data/business/domain-stances.json` 57 行の aim「AdSense は再開手続きだけを進める」は、AdSense が 2026-10-11 に再開済みで `ADSENSE-RESTART-01` のカードも backlog に無いため古い。選択肢は (a) 状態だけを「再開済み・`ad-yield` を週次で追う」に書き換える、(b) 群 H の §3.5 の改訂と同時に直す。推奨は (a) で、根拠は方針を変えずに事実だけを合わせられること。② 群 I の残りとして、`02_事業戦略.md` の受注チャネル (統計の地図・グラフを資料用に作る受注) を再開するかを決め、backlog の `NOTE-PRODUCT-LADDER-01` 段 5 をその決定に合わせる。
- **残り (承認後に実装)**: 群 A・B・C・F・G は `02_事業戦略.md` の改訂案 (§2.1・§2.3・§3.3〜§3.6・§5 の領域表・§6) をオーナーに出し、承認後に反映する。続けて `MEMORY.md`・`project_monetization_contract.md`・01・03・04 を合わせる。群 H は `catalog.ts` の `revenueLayers` と 実験の台帳の pilot 欄 の `route` を 3 収益源に寄せるかをオーナーと決め、schema・テスト・管理画面を同じ差分で直す。群 E は KDP の本ごとの売上を確かめてから扱う。群 D は境界の決定後に扱う。群 K は次の `/monthly-plan` で扱う。各群の対象ファイルと行は 2026-11-05 時点の一覧 (git 履歴のこのカードの旧版) を使う。
- **完了条件**: 各群の記述がイシューマップの見方と矛盾しない。`npm run docs:check`・`npm run check-datasets`・`npm run type-check`・`npm run business-plan:check` が通る。事業戦略の方針の段落の変更はオーナーの承認を得ている。
- **禁止**: vault の決定記録 (`memos/*decision*`) を書き換えない。オーナーの承認なしに事業戦略の方針の段落を変えない。境界が決まる前に公務員 AI 関連の商品・マガジンを消さない。
- **2026-11-30 オーナー判断 (判断表)**: (a)。理由: 10-11 に再開済み

### [MUNI-MANUFACTURING-VALUE-CHECK-01] 製造品出荷額の市区町村データの疑わしい値と年の表記を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-04] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: e-Stat の行の有無の照会を CI で実行する

- **起点 (2026-11-04)**: データ商品 (`MUNI-DATA-PRODUCT-PILOT-01`) の検算で見つかった。値は e-Stat の API と全行で差 0 件で、取り込みの誤りではない。
- **川崎市 1986 年 (原因がほぼ確定)**: 社人統の川崎区 5,840,455 は誤り。川崎市公表の工業統計 (`https://www.city.kawasaki.jp/170/cmsfiles/contents/0000025/25684/1986-3hyou.xls` の第 3 表、取得 2026-11-04) は川崎区 3,066,860・全市 5,842,937 百万円。社人統の値は全市の値とほぼ同じで、県計の超過 2,773,565 が他の 6 区の合計 2,773,564 と 1 だけ違う。[推定] 川崎区の欄に市全体の値が入り、社人統の川崎市 8,614,018 は区の合計なので全市の値が二重になった。e-Stat への問い合わせは未実施。
- **川崎市 1983 年**: 市の値 6,471,684 が低い。公表値 6,528,504、区の合計 6,530,113 で、誤りは市の欄。区の値は公表値と合う。県計も区の合計の側と合う。
- **全年の照合**: 川崎市の統計 (`contents/0000053/53475/kogyo.xls`) と市・7 区を 1980〜2019 年で比べ、差が 0.5% と 300 百万円の両方を超えたのは 13 件。大きいのは上の 2 年と 1980 年の川崎区 +60,137・全市 +62,183 (1.0%)。1980 年は県計と矛盾しないので、公表の時点や範囲の違いの可能性があり、原因は未確定。
- **空欄**: 1998〜99 年の豊田市は e-Stat の記号が「-」(データが得られないもの)。1987 年の札幌市・特別区部・那覇市、1994 年の芦屋市は R2 に行が無く、記号の控えにも無い。e-Stat の API に行があるかは未確認 (照合は R2 の行だけを見た。appId は CI にあり手元に無い)。1987 年の区の合計は特別区 12,058,521 (23 区)、札幌は 6 区で 1 区足りない。
- **年の表記**: 本番の市区町村ランキングは `【2023年度】` と出ていて誤り。metric は `yearFormat: "calendar"` と宣言済みで、県のランキングの題は `2023年`。R2 の `cities.json` の yearName が全行「YYYY年度」で、ページがそれをそのまま使う。県のランキングの FAQ にも「2023年度の1位」が残る。
- **済み (2026-11-04)**: オーナー決定で 1986・1983 年の川崎市を川崎市の公表値へ置き換えた。
- **済み (2026-11-04)**: 再取り込みで R2・本番の市区町村ランキング (全国・神奈川県) に補正値と「2023年」が出た。
- **note (2026-11-04)**: 公開中の記事の ZIP を `muni-manufacturing-shipment-data-v2.zip` へ差し替え、無料部分の川崎市の説明を直した。有料ラインも見出し「ダウンロード」の直前へ直した。所有者画面の添付は 1 件で、非ログインに ZIP 名は無い。見出しと添付の間に空行が数行残っている。
- **年の表記の棚卸し (2026-11-04)**: 有効な指標の R2 3,201 ファイルと yearFormat を照合した。暦年なのに「年度」は 369 指標 (412 ファイル。cities.json 47・values.json 365)、公開中の市区町村ランキングは 44 指標。原因は 2026-10-21 の yearFormat の修正 (`a21c4586a`・`5e72aa59a`) のあと再取り込みが無いこと。年度の指標の不一致 21 件は「年度末」など説明つきの年名で誤りではない。
- **次**: ① 2026-11-05 12:00 JST の月次の全取り込みの成否を見て、e-Stat の 312 ファイルが 0 件になったか同じ照合で確かめる。残れば 50 件以下ずつ取り込み直す。external の 100 ファイルは月次の `relabelPublishedYearNames` が直す。main へ入ってから動く ② 1987 年の行を CI の e-Stat 照会で確かめる ③ 必要なら e-Stat へ問い合わせる ④ develop の変更を main へ入れる。
- **補足**: この Mac の gdal は `libjxl.0.11.dylib` が無く ogrinfo が起動しない (brew の再リンクが要る)。
- **停止条件・禁止**: 補正の定義の外で値を手で直さない。購入者がいる ZIP の差し替えは note への外部変更なので事前に確認する。
- **完了条件**: 川崎市と空欄の原因が記録され、年の表記と注記がサイトと商品で一致している。
- **観測 (2026-11-25)**: 月次の `data-refresh.yml` の最新 (11-05・run 42010655216) は cancelled。公開 R2 の `manufacturing-shipment-amount/cities.json` は 83,956 行で「年度」の行は 0、川崎市の 1986 年・1983 年は公表値と一致、札幌と特別区部の 1987 年の行は 0 件。全 3,201 ファイルの照合は未実施。
- **全件の照合 (2026-11-27)**: 有効な暦年・書き方なしの指標 2,332 件の公開 R2 (`values.json`・`cities.json` 2,461 ファイル、404 は 4) で「YYYY年度」の行を数えた。残りは 9 ファイル・8 指標で、すべて地方公共団体定員管理調査の職員数 (education-department-staff・fire-department-employees・municipal-general-administration-staff (県と市区町村)・police-department-staff・police-officer-count・police-officer-count-per-population (非公開)・prefectural-general-administration-staff・public-enterprise-accounting-staff)。定義は `check-ssds-year-format.ts --explain` で暦年 (期間「4月1日」) と確かめた。本番の市区町村ランキング `/municipalities/ranking/municipal-general-administration-staff` の題が【2024年度】、県のランキングの題は item の年名で 2024年。同日、オーナーの承認で 8 指標を `data-refresh.yml` の名指しで取り込み直した (run 45985076451・success)。公開 R2 の 9 ファイルとも「年度」は 0 行、市区町村ランキングのデータ (`app/municipalities/ranking/municipal-general-administration-staff/values.json`) も「2024年」。本番のページの題は ISR の保存 (`revalidate` 86400・`x-nextjs-cache: HIT`) が古く【2024年度】のまま。次: 1 日以内か次の本番反映の後に題が【2024年】になったことを確かめる
- **年の表記の是正 (2026-11-30・ca2a90f54)**: 市区町村ランキングの読み込み `readMunicipalityRanking` が、指標の `yearFormat` に合わせて R2 の yearName を直す (`relabelYearNames` を流用。暦年の指標は「2023年」)。題・説明・最新の表示・構造化データ・県別ページ・areas のページが同じ読み込みを通る (web 38 件・ranking 70 件のテストと型検査が通過。本番には次のリリースで出る)。残り: 県のランキングの FAQ の「2023年度の1位」は R2 の AI 解説の文なので作り直しが要る。`build-municipality-snapshots.ts` は yearName をそのまま書くので、R2 側でも直すなら生成の段で同じ変換を入れる。空欄 (1987 年の札幌市など) の e-Stat の照会は未着手

### [BLOG-FIGURE-REDRAW-REGRESSION-01] ブログの図の一括の描き直しで出た型の不具合 (出典欄が空・題の右端が切れる・年度が「年」) をサイト側で直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-03] [領域:データ]

- **済み (2026-11-14・7c7f8d7a8)**: 描き直しの型 (棒・タイル地図・実際の形の地図) が、出典名を data JSON、source.json の調査名、指標の定義の source.displayName の順で入れ、どこにも無ければ出典の行を出さない。
- **残り**: (1) `gh workflow run regenerate-blog-svgs.yml` を dry_run=true で回してギャラリーを確かめ、dry_run=false で公開中の全記事の図を描き直す (R2 への書き込みなのでオーナーの指示が要る)。(2) 描き直すと副題が「年度」に変わり、`data/products/kindle/figure-corrections.json` の置換元が消えて本の生成が止まるので、同じ PR で年度と題の校訂の行と `fixFigureTemplate` を外す。(3) git の `contents/blog` に残る古い図 (54 記事 216 枚で題が枠を越える) を `generate-article-charts.ts --slug <slug>` で描き直すか、公開済みの送り箱として片付ける。(4) manufacturing-aichi-dominance の shipment-per-employee-ranking は data JSON の題を「従業者1人当たり製造品出荷額等」に直す (R2 の記事データ)。(5) 0 件を確かめた後、`lintImageTypeSvg` の 2 つの warning を error に上げる。
- **残り (追補・2026-11-14)**: 同じ描き直しで、公開 R2 にある旧版 (目盛りで読む形) のグループ棒の図 14 記事 66 枚 (`0e4a5a8a9` で型を変えた) と、県名の置き方を変えた散布図 (`8b3b3363d`。git 管理下の 16 記事 17 枚のうち 13 枚で県名の出方が変わり、目で確かめたのは 4 枚) も描き直す。暦年の指標で data JSON の副題が「年度」の図は、描き直すと「年」に変わるので、yearFormat が疑わしい指標 (Kindle の台帳が挙げる警察庁の犯罪統計など) は描き直しの前に定義を確かめる。
- **完了条件**: `node .claude/scripts/blog/audit-chart-quality.mjs` (R2 を取り込んだ `.local/r2/app/blog` と `--base contents/blog` の両方) で「出典の行に出典名が無い」0 件・「題が枠の右端を越える」0 件。年度の指標 (per-capita-income-gap の income-map と income-ranking、fiscal-health-50years-trend の fiscal-map) の公開中の図の副題が「年度」。Kindle の対応する校訂が台帳から消え、本の生成が通る。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 型の修正は済み・11-30 に 85 記事を描き直し済み
- **2026-11-30**: 描き直しで要らなくなる校訂 34 図を外すコミット (`wave2/blog` の 8c0fe7d19) は、描き直し (`regenerate-blog-svgs.yml`、dry_run が先) と同時にマージする。残り 7 件の校訂は当たらない
- **2026-12-01 の dry_run (run 46524666402)**: 873 記事のうち 859 本を描き直せた (11 本は data JSON なし)。失敗は 3 本で、散布図の source.json が無い (estimated-hourly-wage-ranking の salary-vs-hours-scatter、manufacturing-aichi-dominance の fetched-employees-scatter、tokyo-real-income-after-rent の cpi-vs-di-scatter。3 記事は今の図のまま)。外した校訂 34 図の直しは描き直し後の図に中身として入っていた。公開版の「年度」が「年」になる 48 図は指標定義の yearFormat が暦年。工業用水の校訂は単位の変化 (万m³/日) に合わせた。`fixFigureTemplate` は描き直せなかった図にも当たる無害な変換なので残した。
- **残り (2026-12-01)**: 校訂 7 件 (manufacturing-aichi-dominance の 6 図と earthquake-insurance-prefecture-gap の散布図) は、描き直し前の公開図にすでに置換元が無く、K-S1-09・K-S1-10 の生成が止まる。公開図の年の表記を指標定義と照らしてから校訂を直す。失敗した 3 記事は散布図の source.json を用意して描き直す。確認: `npm run build-book` の対象 2 冊が通る。

### [KINDLE-K-S1-02-RESEARCH-CYCLE-01] Kindle の校訂で見つけた分母・範囲の指摘が、元のブログ記事にも残っているかを照合する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-04] [領域:チャネル]
- **2026-12-04 前提の変更**: 本の改訂 (やること ⑤) と note への展開は進めない。残すのは「移した残り」の指摘 (分母・範囲の取り違え) が元のブログ記事にも残っているかの照合だけで、残っていればブログを直す。
- **2026-11-30 の棚卸し**: 次の 1 段: NotebookLM の回答から主張を抜き出し、一次資料で確かめる

- **起点 (2026-11-03 オーナー)**: ブログの書き直しだけでなく、ディープリサーチ・参考文献・データで本を厚くし、その過程でブログと note も磨く。最初の 1 冊は販売実績のある K-S1-02。
- **済み (2026-11-03)**: NotebookLM の notebook「stats47 research K-S1-02 食卓の地域差」(`.local/kindle-research/K-S1-02/nb.json`) にディープリサーチで 20 件を取り込み、品目ごとの地域差と要因を聞いた (`ask1.json`)。
- **注意**: 回答の主な出典「家計調査における品目別消費動向と地域差：食文化・社会構造・地理的要因に関する総合研究」は著者・掲載誌が不明で、AI 生成の記事の可能性がある。出典の残りも転載サイト・報道が中心。**回答をそのまま本・ブログに使わない**。
- **やること**: ① 回答から数値と要因の主張を 1 行ずつ抜き出す ② 数値は家計調査 (e-Stat の品目別・県庁所在市別の表、年と 2 人以上世帯を明記) で確かめ、要因の主張は自治体・業界団体・学術論文 (著者と掲載誌が分かるもの) が出典に付くものだけ残す。出典の取れない主張は捨てる ③ 残った事実で、対応するブログ記事に「なぜその地域で多いか」の段を足す (図の年と数値の年をそろえる) ④ 同じ内容を note の記事 1 本に展開する ⑤ 本は `build-book` で作り直し、差分レビュー・`verify-publishable` を通し、`kdp-publish --update` は再度オーナー承認を得てから。
- **完了条件**: 確かめた主張の一覧 (主張・一次資料・確かめた日・採否) が残り、ブログ・note・本の 3 か所に同じ事実が同じ出典で入った。改訂版の差分レビューが PASS。
- **移した残り (2026-11-24・旧 PRODUCT-SALES-READINESS-01)**: S1-02 は食品の支出・購入数量と調査対象都市を元記事の本文・図まで照合する。次の冊で直す箇所: 03 高齢単身の分母・通勤流入と移住、04 介護必要数と不足数・化学工業と医薬品・相談窓口の時間、05 大学収容力と入学定員・保育利用率と希望充足率、06 財政指標の控除/平均期間・目的別と性質別、07 宿泊施設範囲/人泊と人数・国籍から嗜好の断定、08 供給契約と世帯普及率、09 産業出荷/利益/用水効率、10 火災地震合算/強度率の労働時間分母、11 行動者率/稼働率、12 有業者/雇用者。部分校訂だけで章全体を合格にしない。

### [THEME-R2-FETCH-FANOUT-01] 指標の多いテーマの読み込みで R2 の取得がときどき落ちる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-11-03] [領域:サイト]

- **済み (2026-11-14・ef33165c6)**: `loadThemeData` の R2 への取得を、定義・値・全国の系列を通して同時に 24 本までに絞り、失敗した定義と値を 1 回だけ取り直すようにした。
- **残り**: 本番 (Workers の R2 バインディング) のテーマページのログで、`readRankingItemFromR2: failed` と `readAllYearsRankingValuesFromR2: failed` が出ているかを確かめ、結果を記録する。Cloudflare のログを見るにはログインが要るので、週次の計測の記録か、オーナーが開いたログから読む。2026-11-03 の `fetch failed` は直す前のコードでも 2026-11-14 のローカルでは再現しなかった (単独 5 回、5 ページ同時 2 回とも 189 指標がそろった) ので、ローカルで再び起きたら、そのときの開発ログの失敗件数と、同時に開いていたページの数を記録する。
- **残り (性能の切り分け)**: 同じページの描画 1 回ごとに `app/japan/<metric>/series.json` 不在の警告が 131 件出る。5 ページを同時に開くと 1 ページあたり 42〜47 秒かかり、これは同時数の上限を入れた後も変わらなかった。R2 に無い全国の系列を取りに行かない方法 (全国の系列がある指標の一覧を先に引く、など) を決める。
- **残り (追補・2026-11-14)**: テーマ household-food-spending は描画 1 回ごとに `app/japan/<metric>/series.json` 不在の警告が 131 件出る (189 指標のうち 131 指標が R2 に無い全国の系列を毎回取りに行く)。5 ページを同時に開くと同時数の上限に関係なく 1 ページ 42〜47 秒かかるので、開発サーバーの遅さの主因は取得の同時数ではない。`loadThemeData` の説明コメントに「TopoJSON を並列取得」が残っていて、同じ関数の中のコメントと食い違う。
- **完了条件**: 本番のログで上の 2 種類の失敗の有無を確かめた結果を、このカードか improvement-log に日付つきで記録した。
- **棚卸し (2026-11-24)**: 全国の系列を持つ指標の一覧が git にも R2 にも無いので、取りに行かない仕組みを作るには一覧の置き場 (packages/stats-r2 の生成・CI・R2) を決める必要がある。メモリに覚える方式は `r2-storage-design.md` のキャッシュの禁止に当たる。方式を決める。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: git の data/themes/japan/catalogs.json を一覧の正本にする / なし

### [METRIC-DISPLAY-UNIT-WIRING-01] 指標の定義の表示単位 (display) を全画面で効かせる前に、71 指標の換算を監査する
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-02] [領域:サイト] [待ち:判断]

- **済み (2026-11-14・2f232a070)**: 表示単位を決める入口を単位の正典に 1 つ置き (`resolveMetricDisplayScale`: 指標の定義が displayUnit を書いていれば定義、無ければ図の規則で、どちらか 1 つだけを掛ける)、ランキングのページ (都道府県・元の計算方法) の上位と下位・推移・地図のホバー・表・県の詳細と、ブログ本文のランキングカード (`/api/ranking-card`) が同じ単位・倍率・小数桁で出るようにした。
- **残り (R2 の作り直しが要る)**: 定義を直した 22 指標の item.json を作り直す (作り直すまで、入港船舶総トン数は小数 1 桁、年金総額は万円 9 桁で出る)。値を整形済みの文字で R2 に焼いている面 (ホームの注目カード、サイドバー、関連ランキング、カテゴリと調査の一覧の「1 位」) は、`generate-ranking-items.ts` の `deriveFeaturedTop` に `applyRankingValueDisplay` を通して値を表示単位で焼き、読む側 (`rankingTop1Label`・`RankingSidebarClient`・`RelatedRankingsGrid`・`FeaturedRankings`) の単位を同じリリースで表示単位へ切り替える。片方だけ先に出すと「637,958 万円」のように値と単位が食い違うので、R2 の作り直しと画面の切り替えを同時に行う。
- **残り (実装)**: テーマのページの地図と表の節 (`RankingVisualizationSection` に `valueDisplay` を渡す) と指標のタイル、title・seoTitle・seoDescription・FAQ・構造化データを表示単位で書く。seoTitle と seoDescription は指標の定義に実数を書いた文字列なので、`seo-meta-facts` の照合と合わせて作り直す。
- **残り (判断)**: ① CSV の値を表示単位へ直すか。推奨は元の単位のまま (ダウンロードは再利用が目的で、丸めると桁が落ちる。単位の列が元の単位を名乗るので値と単位は食い違わない)。② 型の画像 (`chartValueLabels`) が定義の表示単位を読むか。定義が図の規則と違う単位を選んだ 7 指標 (再エネ設備容量 4 指標の MW と 万kW、水道年間給水量の 百万m³ と 億m³、水道の施設能力と工業用水量の 万m³/日 と m³/日) で、ページと画像の単位が違う。推奨は型の画像も `resolveMetricDisplayScale` を読む (入口が 1 つになり、ブログの図の前後の画像で確かめる)。③ 市区町村の表示を換算するか。推奨は換算しない (都道府県向けの表示単位では小さい町村が 0 に丸まる)。④ 指標の定義の unit の文字列「ｍ3」14 件と「m3」6 件を 1 つに直すか。推奨は直さない (表示は `formatUnitForDisplay` で m³ にそろっており、文字列を直すと再取り込みが要る)。
- **完了条件**: 監査済みの表示単位が、ランキングの表・カード (注目・サイドバー・関連・一覧の 1 位)・title・テーマで同じ値と単位で出て、型の画像とも単位と小数桁が一致し、`check:display-units` と `validate:config` が誤った換算を止める。CSV と市区町村は上の判断の結果に従う。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 4 点とも推奨が書かれている

### [NOTE-KAKEI-GYOZA-DRAFT-01] 家計調査の「餃子日本一は数え方で変わる」の note 原稿を台帳に登録し、カバーと本文の保存をそろえる
タグ: [SNS・マーケ] [種類:制作] [実行:別環境] [起票:2026-11-02] [領域:チャネル] [待ち:ログイン]

- **状態 (2026-11-02)**: 切り口「定義を読む」「都市の間で比べる」から作った無料記事の原稿が作業場 `docs/31_note記事原稿/b-kakei-gyoza-52cities/` (draft.md・chart-data.json。gitignore) にある (Mac の作業場。会社の Windows PC には無いことを 2026-11-13 に確認)。agent が記事台帳 `data/note/articles.json` に下書きとして登録したが、カバーの台帳 (`note:assets:validate` の cover catalog coverage) と本文の R2 保存が無く検査が落ちたため、登録は取り消した。同じ題材の記事は 2026-09-06 に公開済みなので、別稿としての差 (52 市・3 年平均・冷凍とテイクアウトの範囲) を確かめてから進める。
- **次**: ① 既存の公開記事との重複を確かめる ② `npm run note:article` の手順で台帳登録・本文保存・カバー作成をそろえる ③ note-critic の審査。
- **完了条件**: 台帳・カバー・本文の保存がそろい、`npm run note:assets:validate` が通る。公開はオーナーの承認後。

### [BUZZ-MAP-CONTENT-ROLLOUT-01] バズ地図の候補160件がブログ・note・SNSにほとんど展開されていない
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [起票:2026-11-02] [領域:チャネル]

- **実測 (2026-11-02)**: `data/sns/buzz-map-catalog.json` の curated 160 件のうち、着地先が実在するのは15件（ブログ7・ランキング2・テーマ4ほか）。
- **① 台帳の作り直し (2026-11-02 済)**: `generatedAt` 2026-11-02。curated 160件の着地先は live 15件のままで、変化は気候4件 (blocked→needs-content) だけ。型 A〜F・flow は型台帳の「地図（実際の形）」に統合済み (`buzz-map-standards.md` §1)。
- **② 候補 (2026-11-02 選定・オーナー判断待ち)**: P0・`feasibility=now`・ライセンス allowed・記事なしから2本。
  - ブログ: `children-more-than-elderly-muni`「15歳未満が65歳以上より多い街」。R2 `cities.json` で実測すると該当自治体は 1980年1,776 → 2000年375 → 2010年45 → 2015年14 → 2020年6（長久手市・新宮町・粕屋町・南風原町・御蔵島村・小笠原村）→ 2025年0。二値1枚ではなく年ごとの地図（型B=塗りの時系列）で「消えるまで」を見せる構成にする。**2025年値は別表 `0004065933` の補完なので、定義の連続性を確かめるまで「0になった」と書かない。**
  - note: 食の東西境界（`natto-east-west-boundary`・`udon-soba-territory`・`mayonnaise-vs-sauce`・`meat-preference-map`）の4枚を1記事に。家計調査は県庁所在市の値（都道府県単位の `values.json` のみ、市区町村データなし）。
- **次・実行順**: ③オーナーが2本の採否を決める → ブログは2025年値の定義確認 → 地図生成 → 記事、note は4枚の地図 → 記事 ④下書き11件の投稿可否を決める（予約・投稿は承認後）。
- **停止条件**: ライセンス `review-required` の候補（26件）は確認前に公開しない。投稿・公開・R2 反映はオーナー承認後。
- **完了条件**: 候補台帳が最新の公開物で判定し直され、P0 候補のうち少なくとも1件がブログまたは note の記事として公開され、その地図画像が SNS に投稿されている。
- **2026-11-30 オーナー判断 (判断表)**: ブログのみ。理由: note は定義の連続性が未確認

### [IMAGE-PUBLISHER-REMOVAL-01] 統計画像の生成経路から発行元表記（stats47・stats47.jp）を外し、地図をタイル・実形状の2型へ寄せる
タグ: [SNS・マーケ] [種類:改善] [実行:対話] [起票:2026-11-02] [領域:チャネル]
- **2026-11-30 の棚卸し**: 次の 1 段: DataCard.tsx の発行元表記 4 か所を外す

- **済み (2026-11-02・2026-11-10)**: ランキングカード (`all47-svg.ts`)、増減タイル、タイル地図の共通化、バズマップの描画器と spec 生成から発行元を外し、`all47-svg.test.ts` と `tile-change.test.ts` が `assertMinimalChartCopy` を掛けている。
- **済み (2026-11-14・a6334be28)**: X の編集カード (`.claude/scripts/sns/lib/ranking-story-card.ts` の 3 レイアウト) と IG シリーズ共通のフッター (`ig-series/IgSeriesFooter.tsx`。)
- **残り (実装)**: `apps/remotion/src/features/data-cards/DataCard.tsx` の 4 か所 (ヘッダーの「stats47」と、家計レシート・県の図鑑・IG スライドのフッターの「stats47.jp」) を外し、`render-data-card.ts` が作る household-receipt・area-atlas・rank-routes の出力に `assertMinimalChartCopy` 相当の検査を掛ける。変更の前後の画像を保存して目で確かめる。
- **残り (実装・カードの一覧に無かった経路)**: `ranking-instagram/CoverSlide.tsx`、`shared/components/maps/{ChoroplethMapStill,TileGridMapScene}.tsx`、`shared/components/tables/{RankingTable,RankingTableSlide}.tsx`、`area-profile-instagram`、`compare-instagram`、`geo-x/GeoInsightCard.tsx` に `SITE.domain` の描画が残る。今も使う経路 (X の tile-map・Geo の画像・IG のランキングカルーセル) から順に外し、過去画像の再現だけに使う旧コンポジションは対象外と決めて記録する。`BarChartRaceScene.tsx` は描画結果を見て発行元の有無を確かめる。
- **残り (判断)**: (1) 予約中の IG カルーセル素材を再レンダーして R2 を差し替えるか。推奨は差し替える。根拠は、予約の本文・日時・ID を変えずに画像だけを替えられ、決定後に出る投稿へ発行元入りの画像が出続けるのを止められること。(2) 旧画像で予約済みの X 12 件を差し替えるか。X の予約操作が要るのでオーナーの判断を待つ。(3) 地図カルーセルで塗り分けと上位・下位の 2 枚がタイル地図で重なる点を統合するか。
- **停止条件**: 予約中投稿の差し替えで本文・日時・ID が変わる場合と、公開済み投稿の素材を上書きする場合は止める。
- **完了条件**: 今も使う生成経路の可視テキストに発行元が無く、各経路の出力に `assertMinimalChartCopy` 相当の検査が掛かり、予約中の素材の扱いが決まって記録されている。
- **進捗 (2026-11-24・e936389a9)**: データカード・X のタイル地図・Geo の画像・IG のランキングカルーセルから発行元を外した (remotion の vitest 88 件)。残り: 発行元が残る経路 7 本、変更前後の画像の目視、予約中の素材の扱い (判断)。DataCard の表紙の「スワイプして」は画像内の文言の契約 (`chart-image-copy.md`) に反している。
- **進捗 (2026-11-25・7513777c6)**: RankingTable の空き枠のドメイン表示と ThumbHookMap のバッジを外した (DataCard の 4 か所と 3 型の検査は e936389a9 で済み)。残り: `CTASlide`・`ReelLastPage`・`SiteIntro` (CTA・導入の画面) に発行元を残すかの判断、`BarChartRaceScene`、変更前後の画像の目視、予約済みの IG・X の素材の差し替え。

### [REMOTION-RSPACK-WIN-01] Windows で Remotion の描画が rspack のネイティブ部品欠落で起動しない
タグ: [インフラ・計測] [種類:不具合] [実行:windows] [起票:2026-11-02] [領域:チャネル]

- **証拠 (2026-11-02)**: `npx remotion still` が `@rspack/binding` の `requireNative` で `MODULE_NOT_FOUND`。
- **次**: 親と同版の lock metadata（resolved・integrity・cpu/os）を足して `npm install` し、`npx remotion still src/index.ts RankingInstagram-Cover` が通ることを確かめる。依存の変更は他の作業と排他（`local-environment.md`「検証コマンドの粒度」）。
- **完了条件**: この PC で Remotion の静止画が描け、Mac の lock 再生成で項目が消えないことを確認した。

### [AUTH-CREDENTIAL-REGISTER-01] 残りの資格情報 (Mac 全サービス) を登録する
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-10-01] [領域:管理] [待ち:ログイン]

- **残り (オーナーのみ・パスワードは対話入力)**:
  1. **再認証**: `auth_required` で止まっている取得元 (2026-W42 時点で gsc・kdp、10-19 にもしも) を `node .claude/scripts/measurement/refresh-session.mjs <source> --headed` で入れ直す。検証は `npm run measurement:status -- --check` と次の `data/measurement-cycle/latest.json` の kdp・gsc の freshness が pass であること。
  2. **パスワード経路の実証**: A8・もしも・楽天のパスワードでの自動ログインは未実証。セッション切れ時に `refresh-session.mjs <source> --headed` で確かめる。KDP は本棚が有効でも Reports 認証で止まることがあり、`latest.json` の `relogin` が `human_required` / `login_failed` なら人の再認証か Mac 側収集を検討する。
- **完了条件**: Mac と Windows の両方で `/ops/auth` の「この PC」が全行「済」、CI 欄が「済」か「保管」。その後の authenticated-measurement で note・KDP の状態ファイルの `relogin` が `session_valid` か `relogged` になる (CI での再ログインは未実証)。
- **追補 (2026-11-14・セッションの事前確認の初回の結果)**: Google の専用プロファイルに認証 cookie (SID / __Secure-1PSID) が無く「切れている」と出た (11-08 の GSC の取得は成功しているので、ログアウトかプロファイルの構造の違いかを次の週次の取得の前に確かめる)。`note.autologin-failed` の失敗印が残っている (訂正 2026-11-15: これは古い印ではない。11-08 に成功したのは閲覧数だけで、売上は 10-22 17:31 のパスワード再確認の失敗から止まっている。`data/authenticated/revenue-history.json` の note 行は 09-30 と 10-17 の 2 件だけで、11-07・11-08・11-14 の取得は `revenueStatus: "verification_required"`。印がある間は `refresh-session.mjs` が再確認を飛ばすので、売上 API が答えない。オーナーの手順: ① `.local/authenticated-measurement/note-login-login_failed.png` で止まった画面を確かめる ② `.local/authenticated-measurement/note.autologin-failed` を消す ③ `node .claude/scripts/measurement/refresh-session.mjs note --wait-human` でパスワードを入れ直す。画面の文言が変わっていたら同スクリプトのセレクタを直す。止まっているのは認証付き計測の売上 API の経路だけで、note ダッシュボードの記事別の売上列 (`data/note/dashboard/latest.json` の `salesJpy`) は別経路で取れている (2026-09-11 取得の全期間の記録が 3 記事 ¥900 を出しているので列は機能しており、10-11〜11-07 と 10-17〜11-13 の 28 日の記録はどちらも合計 ¥0)。記事別の販売の判定はダッシュボードの記録で読める。週次収益 (NSM) の note 分はこの経路が戻るまで判定不能のまま)。楽天は SSO の認証 cookie を実機で確かめるまで期限を判定できない。日次の確認は launchd の登録がまだで、登録はオーナーが `cp scripts/scheduled/com.stats47.session-preflight.plist ~/Library/LaunchAgents/` と `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.stats47.session-preflight.plist` を打つ。
- **仕組みの是正 (2026-11-16)**:
  - **note**: 10-22 の失敗は、パスワードの誤りではなく読み込み中の画面を判定したもの、と見ている (失敗時のスクショは読み込み中の点 3 つだけで、`pageSignals` は画面を読めないと `hasPassword: true` に倒していた)。`refresh-session.mjs` を、パスワード欄か本文が出るまで最大 30 秒待ってから判定するように直した。読めないときは `undetermined` として印を書かず、2 回続いたときだけ印を書く (パスワードの送信は 1 回の実行で 1 回のまま)。画面が通って見えても、売上 API が `user_verification_needed` を返せば `login_failed` にする。テストは `refresh-session.test.mjs` に 5 件足し、直す前に落ちることを確かめた。
  - **GSC**: Google のログインは自動化しない (2 段階認証は残す)。土曜の `weekly:collect` の最初に `cli.mjs login --if-expired --wait` を足した。認証 cookie が切れていれば、専用プロファイルの Chrome を開いて通知し、人がログインして閉じるのを最大 10 分待つ。cookie は名前と期限だけを読む。
  - **事前通知**: `com.stats47.session-preflight` を launchd に登録した (毎日 9 時。切れている・期限が近い・失敗印ありを通知する)。11-16 19:57 の初回の実行で、GSC が「切れている」と出た。
  - **オーナーの操作 (残り)**: ① GSC: 11-16 19:56 に開いた専用プロファイルの Chrome でログインして閉じる (開いていなければ `cd ~/stats47 && node .claude/scripts/google-admin/cli.mjs login --wait`) ② note: `cd ~/stats47 && node .claude/scripts/measurement/refresh-session.mjs note --wait-human` を 1 回 (印が消え、次からはキーチェーンで自動)。
  - **[仮説]** GSC が 11-11 11:56 以降ログアウト状態なのは、同じ日のカバレッジの取り出しの操作か、Google 側の失効による。検証: 入り直したあと、`.local/session-preflight/latest.json` の gsc が「切れている」に変わる日を特定する。期日 2026-11-28。特定の操作と重なればその操作を直し、重ならなければ金曜に入り直す運用にする。
  - 11-21 の `weekly:collect` で、note の `revenueStatus` が `verification_required` でないこと、GSC が pass になることを確かめる (未確認)。
- **棚卸し (2026-11-22)**: 11-21 の土曜の計測でも、KDP は「Reports の再ログインが通らなかった」、note は `login_failed` (売上管理の画面) で止まった。A8 と楽天は通った。
- **Mac mini のサービスアカウント鍵 (2026-12-06・済み)**: オーナーの指示で `ststs47-mac@stats47.iam.gserviceaccount.com` に新しい鍵 (キー ID `0474f982349e…`) を作り、リポジトリ直下の `stats47-f6b5dae19196.json` (コードが読む名前・権限 600・gitignore 済み) に置いた。GA4 と GSC の照会が通ることを確かめた。旧鍵 `f6b5dae19196…` は Console で有効のまま。前の Mac を使わないなら削除する (オーナー判断)。

### [MUNI-DATA-DEDUP-01] 製造品出荷額の 2 指標 (manufacturing-shipment と -amount) が R2 で同じ値になっている件を正す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-11-01] [領域:データ] [待ち:判断]

- **済み (2026-11-14・調査のみ・コミット無し)**: 原因は、`manufacturing-shipment` (表 0000020203、entities は city のみ) と `manufacturing-shipment-amount` (表 0000010103、entities は prefecture と city) の市区町村値が、`prefToCityStatsDataId` により同じ市区町村表 0000020203 の C3401 から取られていたことである。 (参照: 67dee6384)
- **残り**: ① オーナーが重複の解消方針を決める。案は、市区町村だけの重複指標を止めて amount 側へ寄せる (今回の manufacturing-shipment を含む。同じ形の組が他に 8 組あり、`.claude/scripts` の重複検出を `pref→city` 変換後の取得元で回すと出る: crime-rate-per-1k、foreign-population-per-100k、general-hospital-per-100k、per-taxpayer-income、population-density-habitable、retail-store-count-alt、retail-stores-per、traffic-accident-per-100k)。② 市区町村 ranking の旧 key を現行 key へ 301 で送る仕組みを作る。/municipalities/ranking/ の分岐は未登録の key を 410 にするだけで、RANKING_SLUG_REDIRECTS は /ranking/ 側でしか使われない。③ 止める指標の isActive を false にし、known-ranking-keys・sitemap・content pages・linkage などの生成物を再生成して、制約の下限を縮める。④ オーナーの承認後に R2 の cities.json を再生成し、旧 key のオブジェクトを片付ける。
- **残り (追補・2026-11-14)**: 重複を理由に市区町村の台帳 `data/municipalities/catalog/metric-availability.json` で unsupported にした 7 指標は `isActive: true` のままで、R2 に `app/stats/<key>/cities.json` (約 2.3MB) が残っている。`/ranking/population-density-habitable` は 410 を返すが、公開中の `/ranking/population-density-per-km2-inhabitable-area` への 301 が `data/site/url-history/ranking-redirects.json` に無い (2026 年 6〜9 月の GA4 週次で毎週 2〜23 回表示されていた)。台帳 `data/sns/buzz-map-curated-ideas.json` の habitable-population-density-muni は primaryUrl がその 410 の URL のままである。①の方針に、この 7 指標の無効化と 301 を含める。
- **完了条件**: 2 指標のうち一方が止まって旧 URL が現行 URL へ 301 で着地し、残る指標の設定の年の範囲と表記が R2 の配信値と一致する。重複が増えないことを確かめる検査がある。
- **済み (2026-11-16・オーナー判断「全部寄せる」・未デプロイ)**: 公開中の市区町村ランキング 730 件を、市区町村の取得元 (表 ID・項目) が同じ組で洗い出し、本番 R2 の `cities.json` の値で突き合わせた。
- **残り**: ① 本番デプロイで 301 が効いたことを `curl -sI https://stats47.jp/municipalities/ranking/manufacturing-shipment` で確かめる ② R2 に残る止めた指標の `app/stats/<key>/cities.json` を消すかは、R2 の正本の削除なのでオーナー判断 (害は無い)。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 害は無く、削除は取り消せない。見送ったのはこの操作だけで、カードの残りは続く

### [INCOME-SOURCES-LEDGER-01] stats47 の AdSense と KDP の月次受取を vault の収入台帳に載せ、給与以外の収入源の比率に入れる
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-30] [領域:管理] [待ち:ログイン]
- **2026-12-04 前提の変更**: 収入源の中心は AdSense。KDP は既刊の記録だけにする。

- **起点 (2026-10-30 オーナー)**: 「複数の収入源を持ちたい」。
- **読者の課題／HARM**: 本カードは収益の計測 (M: Money は運営者自身の判断材料)。新しい打ち手ではない。KDP を増やすかの判断は既存の `KDP-EXPANSION-01`、doboku-note 分は doboku-note の DN-0920 が持つ。
- **次 (実行順)**:
  ① AdSense の月次の確定収益 (支払いレポート) を取得する経路を決める (管理画面の手動 export か、既存の計測の段に足すか)。
  ② KDP の月次レポートを ASIN で stats47 分と doboku-note 分に分ける (`products:sales` の台帳と突き合わせる)。
  ③ 月 1 回、①②の確定額を vault の収入台帳へ渡す (種別 `AdSense入金` を足すかは vault の家計SSOT の規約に従う。台帳の編集は vault 側の `kakei-curator` / `/log-kakei` の経路で行う)。
- **停止条件・禁止**: 見込み額・未確定額を確定として渡さない。欠測の月を 0 円にしない。
- **完了条件**: 直近 3 か月の AdSense と stats47 分の KDP の確定受取が vault の収入台帳にあり、給与以外の収入に占める stats47 の比率を月次で出せる。

### [INFRA-TIMELINE-01] 交通網の変遷 (高速道路・鉄道の時系列 GIS) を公開できる状態にし、見せ方を画像・動画・SNS へ展開する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-29] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: R2 の manifest と summary の SHA の照合

- **現状 (2026-10-29)**: `/geo/history/<expressway|railway|airport>[/<regionCode|NN>]` をローカルで実装済み。台帳 `packages/gis/src/infra-history/networks.ts`、生成 `build-infra-history.ts`、成果物は `.local/r2/app/geo/history/` のみ (R2 未反映)。N06・N05 の時系列は非商用だが、2026-10-29 にオーナーが事務局から電話で了承を得た (`PHONE_PERMISSION_2026_10_29`: 広告なしページでの地図表示 (加工データの配信を含む)・SNS)。電話も証跡として認める決まりに変えた (gis-data.md)。台帳は `public-approved` で `isInfraNetworkPublishable` が true (noindex 解除・R2 ガード通過)。ページは広告・アフィリエイトなしのまま (広告のあるページ `ad-page` は了承の範囲外)。
- **次 (実行順)**:
  ① (済み) 事務局の了承を台帳に記録した。
  ② R2 反映 (CI の `r2-publisher` 経由。承認のうえ)・サイトマップ追加・`/geo` からの導線を同じまとまりで行い、デプロイはオーナーの指示で 1 回。
  ③ 見せ方の展開: 全国・地方の年別静止画 (参考書籍『統計から読み解く色分け日本地図』の見開き型: 地図 + 凡例 + 総延長 + 順位表) と Remotion の時系列動画を同じ summary / topojson から作る。SNS 投稿は了承の範囲 (`sns`) に入っている。
  ④ 鉄道の開業年の 1950 年以前 (原典で 1950 に丸め) と、高速道路の延長が公表値 (供用延長) と一致しない点を、画面の注記以上に扱うか決める。
- **停止条件・禁止**: 了承の証跡 (日付・相手・範囲) を台帳に書く前に R2 へ置かない、検索に出さない。了承の範囲に `ad-page` が無ければ広告・アフィリエイト枠を足さない。年不明 (999) を推測で埋めない。
- **完了条件**: 本番の `/geo/history/expressway` と `/geo/history/railway` が 200・広告なし・地図表示で確認でき、R2 の manifest と summary の SHA がローカル生成と一致する。
- **本番の確認 (2026-11-25)**: `/geo/history/expressway`・`/railway`・`/airport` は本番で 200、サイトマップにも載っている (② は済み)。残り: 完了条件の「広告なし」と R2 の manifest・summary の SHA の一致の確認、③ 見せ方の展開、④ 注記の扱い。
- **統合 (2026-11-30・INFRA-HISTORY-R2-PUBLISH-01・ROADS-THEME-N06-LICENSE-01)**: 交通網の変遷の公開を 1 枚で扱う。問いのページの計算結果の R2 反映は N06 の利用条件が解けるまで見送る (11-30 承認の範囲)。広告のあるテーマページの N06 の時系列地図は、/geo/history/expressway への導線に置き換える (11-30 判断)
- **(INFRA-HISTORY-R2-PUBLISH-01) 2026-11-30 オーナー判断 (判断表)**: 見送る。理由: N06 の時系列は非商用の条件が未解決。見送ったのはこの操作だけで、カードの残りは続く
- **(ROADS-THEME-N06-LICENSE-01) 2026-11-30 オーナー判断 (判断表)**: 導線に置き換える。理由: N06 の時系列利用は非商用
- **本番の確認 (2026-11-30)**: `/geo/history/expressway`・`/railway` は 200 で、HTML に adsbygoogle・affiliate は 0 件。R2 とローカル生成の SHA の一致は、手元に生成物 (`.local/r2/app/geo/history/`) が無く未確認。次の `infra-history-publish.yml` (apply=false) の dry-run で照合する

### [GIS-ATTRIBUTE-LEDGER-01] GIS の属性 (各データが持つ項目と意味) と区分を data/geo/ の JSON 台帳 + Schema に集約し、地図・凡例・吹き出し・集計がそこから引く形にする
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-10-29] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: run-pipeline の属性出力と、観測と台帳を比べるテスト

- **済み (2026-11-14・cb5cff3e9)**: 属性の原典台帳 geo.ksj-attributes を作りました (data/geo/attributes/<dataId>.json と config/schema/geo.ksj-attributes.schema.json。)
- **残り**: 取り込み (run-pipeline.ts と acquire-public-ksj.ts) が、観測した属性名を生成物 data/geo/attribute-inventory.json に書き出すようにします。合わせて Schema 付きでカタログに登録します。公開済み 50 件の分は、R2 の配布ファイルを読むだけで一度埋めます (R2 の認証がある端末か CI で行います)。
- **残り**: R2 を使わないテストで観測と台帳を突き合わせます。観測にあって台帳に無い属性は縮小専用の一覧で固定し、台帳にあって観測に無い属性はエラーにします。このテストを pre-commit と test:packages に載せ、未整理の件数 (データ数と属性数) をカードに書きます。
- **残り**: 単体 GIS ページで項目説明を持つデータ (pages.json の 50 件) の属性の台帳を、公式のデータ詳細ページから埋めます。確かめていない意味は「未確認」と書きます。そのうえで GeoSourceField の key・label を台帳から引き、data-configs には読み物の文章だけを残します。
- **残り**: registry.ts の prefectureSource (W09・W01) を属性の台帳の役割 prefecture に移します。property-map.ts (N02・S12・P04) も台帳の distributedName から組み立てます。classifications.json の field は、属性の台帳の codeTable を持つ属性と一致することを attributes.test.ts が固定しているので、どちらか一方に寄せます。
- **残り (判断)**: 手順 7 について判断が要ります。datasets.ts と networks.ts は、すでに JSON 台帳の読み込み口になっています。TS に記録が残っているのは registry.ts の技術設定 (downloadUrlPattern・geojsonDirInZip・simplifyOptions・shapefileEncoding) と prefectureSource・propertyMap だけです。推奨は、prefectureSource と propertyMap を属性の台帳へ移し、パイプラインの技術設定は registry.ts に残して data-storage.md に例外と理由を書くことです。理由は、技術設定は原典の事実ではなく取り込み処理の設定で、ほかの台帳から ID で指されないためです。もう一つの選択肢は、全部を data/geo/ksj/pipeline.json + Schema へ移し、KsjDataId の型の弱まりを読み込み時の検証で補うことです。
- **完了条件**: npm run check-datasets が data/geo/attributes/*.json と data/geo/attribute-inventory.json を Schema と refs で検査して通ることが条件です。突き合わせの検査が CI に載り、未整理の件数が数字で分かることも必要です。さらに、単体 GIS ページの項目・県の帰属・属性名の付け替えが、すべて属性の台帳から引かれていることが条件です。
- **進捗 (2026-11-25・e50c70c39d)**: 取り込みが観測した属性名を `data/geo/attribute-inventory.json` に記録する処理と Schema を足した (台帳は空。`geo.sources` の path を `data/geo/source-{name}.json` に狭めた)。残り: 公開済み 50 件の初回記録 (R2 の認証が要る)、原典台帳との突き合わせ検査、項目の説明、registry.ts の移行。

### [UI-COMPONENT-CONSOLIDATE-01] 同じ役割の UI 部品を 1 つにまとめ、名前を「対象 + 役割」に揃える (推移・数値タイル・凡例・高速道路の時系列地図)
タグ: [UI・UX] [種類:改善] [実行:対話] [検証:npm run design-system:check -w apps/web] [起票:2026-10-29] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 推移の線の部品 1 役割だけを統合する

- **なぜ (2026-10-29 の交通網の変遷の作業で見つけたこと)**: 「数値 + 推移」という同じ役割に組み方が 4 つあり (地方財政 `LocalFinanceDashboard`・ランキング `RankingNationalAverageStat`・交通網 `InfraHistoryExplorer`・テーマの `KpiCard`)、ページごとに見た目と操作が違う。名前が作り方・大きさ (`Mini`・`Numeric`・`D3`) を表していて役割が分からず、似た部品が増える。カタログ `.claude/rules/chart-component-standards.md` も実物から古く、§2-D の `TrendSparklineCard` はリテラル検索で定義も呼び出しも見つからず、`stats-card` (KpiCard) も定義データからのリテラル参照が見つからなかった (動的な組み立ては未確認)。
- **使用箇所の実測 (2026-10-29、apps/web/src と packages の tsx。テストを除く)**:

  | 役割 | 今ある部品 | 呼び出し | 違い |
  |---|---|---|---|
  | 推移の線 | `MiniLineChart` (`@/components/charts/MiniCharts`) | `LocalFinanceDashboard` 2 か所 | 軸なし・比較の破線・useD3Tooltip・最後の点を強調 |
  | 推移の線 | `NumericTrendChart` (`@/components/charts/NumericTrendChart`) | `RankingNationalAverageStat`・`InfraHistoryExplorer` | 数値軸・暦年軸・選択年の印・`NumericDomainPolicy` |
  | 数値タイル | `StatTile` (`@/components/surface`) | 地方財政・地域データブック・テーマの指標カード・ランキングの詳細パネル・交通網 | バッジ・補足・子にチャート |
  | 数値タイル | `KpiCard` / `KpiCardClient` (`@/components/stat-charts`) | `DashboardComponentRenderer` 1 か所 | バッジ・増減。`StatTile` と役割が重なる |
  | 区分の凡例 | `ChartLegend` (`@/components/charts/ChartLegend`) | 地方財政・交通網・単体 GIS 地図 | inline / list・切り替え (`aria-pressed`) |
  | 区分の凡例 | `D3ChartLegend` (`packages/visualization/src/d3/components/shared`) | D3 の Bar・Line・Mixed・StackedArea の 4 チャート | 四角 / 線の印。切り替えなし |
  | 連続値の凡例 | `ChoroplethLegend` (visualization) | 都道府県地図・市区町村地図 | 色の濃淡で値の大小。**役割が違うので残す** |
  | 高速道路の時系列地図 | `HighwayTimelineMap` + `ThemeHighwayTimelineSection` (`@/features/highway-history`) | 道路テーマ (`theme-section-registry.tsx`) | R2 `app/highway-history/` を読む旧系統 |
  | 高速道路の時系列地図 | `InfraHistoryExplorer` の地図 (`@/features/infra-history`) | `/geo/history/expressway` ほか | 交通網の変遷。鉄道・空港も同じ部品 |

- **方針**:
  - まとめる基準は「役割と受け取るデータの形が同じ」こと。見た目が似ていても役割が違うもの (`ChartPanel` と `StatTile`、区分の凡例と連続値の凡例) はまとめない (カタログ §2-C「カードフレームの役割分担」の 2026-06-23 の誤判定の記録)。
  - 名前は「対象 + 役割」にする。作り方 (`D3`)・大きさ (`Mini`)・軸の種類 (`Numeric`) は名前に入れず、引数で表す。候補: 推移 = `TrendChart` (`axis`・`selectedYear`・`comparison` を引数に)、区分の凡例 = `CategoryLegend`、連続値の凡例 = `ScaleLegend`、数値タイル = `StatTile` (据え置き)。最終の名前は手順 1 の棚卸しのあとに決める。
  - 「数値 + 推移」の組み方は 1 つにする: `StatTile` の子に推移を置く形を正とし、パネルの中で数字を手で組む書き方をやめる。
- **手順 (この順で。各段で `npm run design-system:check -w apps/web` と、触った workspace の vitest related を通してから次へ)**:
  1. **棚卸し**: カタログ §2 の全部品の役割・受け取るデータの形・呼び出し箇所・まとめ先を表にしてこのカードへ追記し、カタログと実物のずれを洗い出す。`KpiCard` は `stats-card` を組み立てる経路を実行時の出力まで確かめ、使われているかを決める。
  2. **推移の線をまとめる**: `MiniLineChart` と `NumericTrendChart` を 1 つにし、軸・選択年の印・比較の破線・ツールチップを引数で切り替える (`useD3Tooltip` と `NumericDomainPolicy` を保つ)。呼び出し 4 か所を移し、旧名は再 export で残さず消す。
  3. **数値 + 推移の組み方を 1 つにする**: `RankingNationalAverageStat` の手組みを `StatTile` + 推移の部品に置き換える (隣の「上位3件」と高さを揃える要件は保つ)。`KpiCard` は使われていれば `StatTile` へ寄せ、使われていなければ消す。
  4. **区分の凡例をまとめる**: `ChartLegend` と `D3ChartLegend` を 1 つにする。置き場は依存の向きを確かめて `packages/components` か `packages/visualization` にする。
  5. **高速道路の時系列地図を 1 系統にする**: 道路テーマの `ThemeHighwayTimelineSection` を `/geo/history/expressway` への導線か同じ部品に置き換え、`features/highway-history` を消す (N06 の問題は `ROADS-THEME-N06-LICENSE-01` と同じ差分)。R2 の `app/highway-history/` の削除は、読み手が無いことを確かめ承認を得て `r2-maintenance.yml` で行う。
  6. **名前を揃え、戻らないようにする**: 決めた名前に変え、`check-design-system.mjs` に旧名の import を拒否する規則を足し、カタログ (§2-A〜2-D) と `.claude/rules/ui-components.md` を書き直す。
- **停止条件・禁止**: 役割が違う部品をまとめない。名前の変更だけを先に行わない (まとめる前に名前を変えると二度手間になる)。旧名を再 export で残さない。手順 5 の R2 削除は承認の前に行わない。見た目の変化 (余白・文字の大きさ) は右ペインで変更前と比べ、テンプレートの見本 (demos.shadcndashboard.dev) から外れていないか確かめる。
- **完了条件**: 推移・数値タイル・区分の凡例・高速道路の時系列地図が、それぞれ 1 つの部品になっている。カタログに載る部品と実物が一致する (無いものが載っていない)。旧名の import を `design-system:check` が止める。web の vitest 全件が通る。

### [GEO-QUESTION-DESIGN-01] 地域分析の「問いのページ」を、分析の型・問いの台帳・回遊・ナビまで設計し、試作 4 本を作り直す
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [検証:npm run content:check] [起票:2026-10-29] [領域:サイト]

- **なぜ (2026-10-29 のオーナーとの議論)**: 「表示できるものを全部選べる画面」を 2 回作り込んでしまったので、公開する組み合わせページは問い → 分析 → 見せ方から設計する。試作 4 本で、① ページどうしのつながり、② サイト全体の中での位置 (左サイドメニューは「地域分析」1 項目だけ)、③ 分析の方法 (4 本とも「組に分けて推移を並べる」1 種類だけ) が未設計と分かった。
- **これまでの決定 (詳細は `GEO-OVERLAY-URL-01` の決定 1〜3)**: geo は重ねて見せ、検算できる形まで (因果の解釈はブログ・テーマ)。公開するのは問いのページ `/geo/<問い>` で、`/geo/map` は検索対象外。ページの順は 問い → 組の推移のグラフ (主役) → 地図 (補助) → 組の決め方 → 読み方の注意 → 言わないこと → あわせて見る → 出典の 1 行。重ねる単位は「主題」(subject)、台帳 `data/geo/subjects/subjects.json` + Schema。
- **試作 4 本 (すべて noindex)**: `/geo/ic-population` (IC の供用開始年で市区町村を 4 組 → 人口指数)、`/geo/ic-manufacturing` (IC までの距離帯 4 組 → 出荷額の割合)、`/geo/shinkansen-population` (駅の開業年 4 組。駅のある市区町村は 102 だけで 1 都市が組を左右する)、`/geo/airport-tourism` (空港の種別で県を 3 組 → 宿泊者数指数。統計が 2009〜2024 年しかなく開港の前後は比べられない)。計算は `packages/gis/src/geo-questions/scripts/build-geo-questions.ts` → `.local/r2/app/geo/questions/<問い>.json`、問いの定義は試作のため `apps/web/src/features/geo-questions/lib/questions.ts`、画面は `apps/web/src/features/geo-questions/`。
- **再現手順**: `node --import tsx packages/gis/src/infra-history/scripts/build-infra-history.ts --network all` → `build-expressway-joints.ts` → `build-geo-questions.ts` → `npm run dev:web`。会社の Windows PC では memory `proxy-preload-for-fetch-scripts` の preload を先に読ませ、R2 の中継 (`apps/web/scripts/r2-dev-gateway.ps1`) は許可を変えたら dev を起動し直す。
- **決めること (この順で。各段の決定をこのカードに書いてから次へ)**:
  1. **分析の型を決め、4 つの問いに割り当てる**。候補: 開通を起点に揃える (イベントスタディ)、似た地域と比べる (差の差)、相関 (距離と増減率)、時系列の連動 (ラグ)、位置関係 (バッファ・到達時間・空間的自己相関)。型の一覧と名前、型ごとの検算 (途中の結果と保存則)、図の種類を決める。市区町村・距離との相関は新しく作る (都道府県は既存の `app/correlation/`)。どの型でも示すのは計算と並べた結果まで。
  2. **問いの台帳の形を決める**: 問い・系統・分析の型・入力・組の決め方・読み方・言わないこと・関係を `data/geo/` の JSON + Schema に置き (memory `feedback_authored_ledgers_in_data`)、`questions.ts` をここへ移す。
  3. **回遊を既存の台帳に載せる**: `data/content/` (`npm run content:sync` / `content:check`) に問いのページを登録し、`uses`・`explains`・`themeContext`・`geo` の関係を張る。表示は既存の右レール・回遊の部品を使う。
  4. **ナビを決める**: 左サイドメニューの「地域分析」を開閉できるグループにし、`/geo` のハブで系統別に問いを並べ、問いのページでは同じ系統の問いを右レール (狭い画面は本文の下) に出す。
  5. 1〜4 に合わせて試作 4 本を作り直し、右ペインで見ながら調整する。
- **関連カード**: `GEO-OVERLAY-URL-01`、`GIS-ATTRIBUTE-LEDGER-01`、`UI-COMPONENT-CONSOLIDATE-01`、`INFRA-TIMELINE-01`。
- **停止条件・禁止**: 表示できるものを並べるだけの組み合わせページを公開しない (問いが先)。因果を断定する文言をページに書かない。問いの定義を feature の中に置いたまま公開しない (台帳へ移してから)。組の計算の途中結果 (どの市区町村をどの組にしたか) を捨てない。
- **完了条件**: 分析の型と問いの台帳が決まって `data/geo/` にあり、4 つの問いのページが台帳から作られ、`data/content/` の関係で関連ブログ・ランキング・テーマとつながり (`npm run content:check` が通る)、サイドメニューと `/geo` のハブから辿れる。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 型を 2 つに絞り、公開は ic-population 1 本から / 公開
- **統合 (2026-11-30・GEO-OVERLAY-URL-01)**: 問いのページの公開構造に、未確定の方針 ①〜⑤ (/geo/history を正本に残す・広告なし・公開可否の判定・人口の年の扱い) と、url-policy.ts へ /geo を載せる手順、middleware のテストと smoke に /geo/map・/geo/history の代表 URL を足す完了条件を加える
- **(GEO-OVERLAY-URL-01) 2026-11-30 オーナー判断 (判断表)**: 進める。理由: 決定 1〜3 と整合する運用案

### [CI-LIVE-R2-TEST-FLAKE-01] 単体テストと PR のビルドが公開 R2 の一時的な不調で落ちる
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-29] [領域:サイト] [待ち:判断]

- **判断待ち (2026-11-14)**: 公開 R2 が不調のとき、固定データを読む 2 テスト (`license-exclusion`・`delivery-integrity`) をどう扱うかをオーナーが決める。(a) skip を許す (品質の例外台帳に test-skip 2 件を足す。定期監査は `PACK_SNAPSHOTS_STRICT=1` で従来どおり止める) / (b) skip を許さず、CI の固定データを `actions/cache` で持ち越す / (c) 2 テストを別ジョブへ分けて必須チェックから外す。
- **なぜ手元で決められないか**: (a) は `quality-exceptions` の検査が例外の追加を禁じており、「固定データが取れなければ止まる」という現在の方針 (`0f754efda`) を緩める判断になる。固定データを fixture にする案は、テストが実データの件数 (P-12 は 2,491 指標など) を固定していて、13 パックで数千指標になるので採れない。
- **観測 (2026-11-14)**: `R2_PUBLIC_FETCH_URL=http://127.0.0.1:9` で、Unit Tests の前処理が `packages/product-factory` の全 55 テストファイルを巻き込んで落ちることを再現した。
- **再観測 (2026-11-15・別の原因)**: 公開 R2 の中身が変わっても同じ 2 テストが落ちる。 (参照: run 43685432330・ff44de49e)
- **次**: 判断の後、前処理に取得失敗の許容を足し、2 テストに固定データの有無の判定を入れる (約 1 時間)。Build Check の R2 読み取り件数と所要の測定は未着手。
- **完了条件**: 公開 R2 が不調でも、関係の無い PR の必須チェックが落ちない。
- **2026-11-30 オーナー判断 (判断表)**: (b)。理由: (a) は例外の追加が禁止

### [BLOG-QUESTION-ANSWER-01] 「〜が最も少ない県はどこ」の質問形の検索に、答えを冒頭に置いた記事で応える
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **証拠 (GSC 2026-W42 のクエリ・`data/gsc/snapshots/2026-W42/queries.csv`)**: 「病院数が最も少ない都道府県はどこ」1,869 表示をはじめ、病院が少ない県を問う言い回しが 12 通りで計約 7,800 表示ある。
- **案**: 答え (県名・値・順位) を冒頭 1 文に置き、人口あたりで並べ替えると順位が逆転するか、を本文の主題にする型を作る。AI の概要表示で答えだけ取られても、人口あたりの逆転と図は記事に来ないと分からない構成にする。headless の型ガイド (`ARCHETYPE_GUIDE`) に足し、トピックは GSC の質問形クエリから決定的に拾う。
- **次**: ① 一般病院数と人口 10 万人あたりの一般病院数で 1 本書き、4 週の表示とクリックを記録する ② 質問形クエリを抽出するスクリプトを topic-queue の入力に足すかを、その結果で決める。
- **完了条件**: 1 本が公開され、4 週の GSC 実測が記録され、型を広げるか決まっている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 「病院が少ない県」の 12 通りで約 7,800 表示

### [BLOG-WHITEPAPER-METRIC-GAP-01] 白書が地域差を論じているのに記事が無い指標で書き、データの無い論点は取り込み元を決める
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **済み (2026-11-14・d8fad9579)**: 救急搬送の病院収容時間の型A の下書き `contents/blog/ambulance-hospital-arrival-time-prefecture-gap/` を published: false で作り、quality-gate と factual gate を blocker 0 で通した。
- **残り**: 救急の下書きを別プロセスの critic で審査し、REVISE なら直して review.md を PASS にする。headless の critic を使うか blog-critic agent を使うかは実行者が決める。
- **残り (判断・新記事か是正か)**: 交通事故死傷者 (`traffic-accident-casualties-per-population`) は公開済みの `traffic-accident-deaths-regional-risk` が事故件数と死者数で同じ主題を扱い、保育の待機 (`nursery-waiting-children-count`) は `waiting-children-progress`「16県がゼロ達成、残る待機児童」が同じ主題を扱っている。選択肢は (a) 新記事を 2 本書く、(b) 新記事は書かず、既存 2 記事の brushup で該当ランキングへのリンクと図を足す、の 2 つである。推奨は (b) で、根拠は同じ問いに答える記事が 2 本になると検索で食い合い、既存記事には既に表示の実績があることである。
- **残り (取り込み・放課後児童クラブの待機児童は取り込む)**: こども家庭庁「放課後児童健全育成事業 (放課後児童クラブ) の実施状況」の令和7年版 PDF (2025-12-23 公表・5月1日現在・毎年 12 月公表) の p32「利用できなかった児童数 (待機児童数) (対前年入り)」に 47 都道府県の人数と前年値がある。p29・p31 には登録児童数もあり、率にできる。ambulance-hospital-arrival-time と同じく `fetcherKey: 'manual'` と provenance (PDF の URL・ページ・列) で指標を作り、令和5〜6年版の PDF で過去年を足す。
- **残り (取り込み・特殊詐欺は見送る)**: 警察庁「令和6年における特殊詐欺及びSNS型投資・ロマンス詐欺の認知・検挙状況等について (確定値版)」(2025-05-23) では、都道府県別の件数は東京など上位の県の文中の記述だけで、47 都道府県の表は確認できなかった。都道府県警察は自県の件数と全国順位を個別に出している (兵庫県警の令和6年確定値など) が、47 本を集める取り込みは出典の形がそろわないため見送る。警察庁か警察白書の統計資料に 47 都道府県の表が見つかれば再検討する。
- **完了条件**: 救急の下書きが審査 PASS で outbox にあり、交通事故死傷者と保育の待機の扱いが決まって実行され、放課後児童クラブの待機児童の指標が取り込まれているか、取り込みのカードが起票されている。
- **オーナー決定 (2026-11-24)**: 推奨どおり (b) 新記事は書かず既存 2 記事の brushup でランキングへのリンクと図を足す を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: traffic-accident-deaths-regional-risk と waiting-children-progress の brushup を起こす
- **済み (2026-11-25)**: 救急の下書きを blog-critic で審査し、因果の断定を弱めて PASS にした (`3928e4f86`)。(b) を実行し、`traffic-accident-deaths-regional-risk` に死傷者数のランキングの図とリンク・交通量×死者数の散布図を足し、出典を確かめられない記述を外した (`f85633c9f`)。`waiting-children-progress` に待機児童数のランキングの図とリンクを足し、元データを失った図を R2 から作り直した (`3880d313a`)。3 本とも published:false で送り箱にあり、quality-gate blocker 0・ci-factual-gate 通過・critic PASS。
- **公開 (2026-11-25)**: 2 本の再公開は本番の h1 が新版になった。救急の新記事は R2 に公開し sitemap の一覧にも入れた (`b928413dc`) が、middleware の `isKnownPublished` はビルド時の一覧を読むので、本番は次の main へのデプロイまで 410 を返す。2026-11-25 のデプロイ (PR #1301・run 45516018452) の後に本番 200 と h1 を確かめた。残りは下の放課後児童クラブの取り込みだけ。
- **残り**: 放課後児童クラブの待機児童の指標の取り込み (上の「取り込み」の項)。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 11-24 オーナー決定で (b) 済み

### [BLOG-RELEASE-CALENDAR-FOLLOWUP-01] 公表暦で見つかった年次更新待ちの取り込みと、国勢調査の集計ごとの公表
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-14] [領域:サイト]

- **1**: 公表暦 (`74137ea77`) の releaseDue に、公表済みなのに年次を更新していない指標が 94 件出ている (賃金構造基本統計 37・学校基本調査 18・人口動態 18 など)。調査ごとに e-Stat から取り込み、R2 の観測値を新しい年へ上げる (R2 の書き込みはオーナーの承認後)。
- **2**: 国勢調査は通勤・就業の指標の早すぎる検出を避けるため、最後の基本集計 (2020 年調査では 2022 年 7 月) で数えている。人口と世帯だけの指標は、人口等基本集計の公表 (2025 年調査は 2026-09-29) から約 1 年検出が遅れる。調査の公表を集計ごとに分け、指標がどの集計から来るかを持たせる。
- **完了条件**: 1 は releaseDue の件数が 0 か、残す理由が調査ごとに書いてある。2 は人口と世帯の指標が人口等基本集計の公表日で検出され、テストで固定してある。
- **進捗 (2026-11-24・ca5f712ea)**: 2 は済み。公表暦に集計ごとの公表日を足し、国勢調査の人口等基本集計 (2026-09-29) に世帯 6・外国人 4 の指標を載せた。未婚者割合と人口集中地区は公表内容の表記に無いので、最後の集計の日付で数えるまま。残りは 1 (年次更新待ち 94 指標の R2 への反映) で、承認の後。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 観測値を新しい年へ上げる更新
- **2026-11-30 の確認**: 年次更新待ちの 97 指標 (stale-data-years.json の releaseDue) は、どれも R2 の最新年が config の years.to まで取り込み済みで、取り込み忘れではない。e-Stat の表自体が古い (例: 賃金の表 0003445758 は 2023 年まで)。調査ごとに新しい表を探して config を直す作業になる

### [BLOG-HEADLESS-AUTHOR-01] ブログ執筆を headless `claude -p` のバッチに移し、本数を増やしながら 1 本あたりの費用と通過率を記録する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npx tsx packages/ai-content/src/scripts/write-blog-headless.ts --dry-run] [起票:2026-10-28] [領域:サイト] [進行中]

- **背景 (2026-10-28 オーナー指示)**: 「Claude のトークン消費を節約してブログをもっと展開したい」。
- **実装 (branch `claude/determined-newton-2d077c`)**: `packages/ai-content/src/scripts/write-blog-headless.ts` + `src/services/claude-cli-runner.ts`。準備 (`generate-blog-article.ts`) が作った prompt を sonnet・effort low の `claude -p` で書き、`quality-gate.mjs` + `ci-factual-gate.mjs` → 別プロセスの critic (`buildBlogCriticPrompt`・本文だけ) → REVISE なら指摘と原稿を author に返して 1 回書き直す。記録は `data/blog/headless-runs.csv`。公開はしない (`published:false` のまま)。手順は `/write-prepared-article` の「headless 経路」。
- **量産の入口 (2026-11-04)**: `npm run blog:batch` に一本化した (対象選定〜`--ingest`・一覧。`blog-quality-standards.md`「量産バッチ」)。書く前の材料・書く価値の判定・地方と題の検査も入れた。
- **実測 (2026-10-28 の要約、明細は `data/blog/headless-runs.csv`)**: 5 本・15 run で、1 本あたり (書き直し 1 周込み) 1.8〜4.9 万トークン・$0.10〜0.27。
- **実測 (2026-12-06・オーナー決定で 12 月は月間の上限を超えて追加)**: 量産バッチ 3 回とやり直し 1 回で 52 件を準備し、39 本を公開した (1 回目 11 本、`--fix-majors` を付けた 2 回目以降で 28 本)。書かなかった 13 件は、準備の段で止まった 11 件 (県が 47 に満たない 9・散布図の点が 40 しかない 1・R2 に値が無い 1)、審査の差し戻し 1 本、定義が不確かな相関 1 本。2 回目以降は 157 万トークン (sonnet) で、公開 1 本あたり約 5.6 万トークン。1 回目は執筆 3.4 万 + subagent の修正 2.8 万で約 6.2 万だったので、総量はほぼ同じで、修正の分が上のモデルから sonnet へ移った。`--fix-majors` の後も 2 回目の 22 本中 13 本に major が 32 件残り、事実・因果・定義に関わる 12 本は手で直した。
- **12-06 に見つけた次の手**: ④ 家計調査の品目の分類を書き手が取り違える (油揚げを「他の大豆製品」の例に、味噌を「大豆加工品」の内訳に書いた。どちらも別の品目として `data/metrics/` にある)。同じ分類の兄弟品目の名前を `blog-article-materials.ts` から prompt に渡す ⑤ 背景は `codex exec -s read-only` に `request-article` の prompt を渡すと 1 枚約 35 秒・3 並列で作れた (31 回中、失敗は冒頭を直した後の prompt hash の不一致 1 回だけ)。使い捨てのスクリプトで回したので、量産バッチの段として入れる ⑥ 全国家計構造調査の値が「10〜11 月の月平均」であることを書き手が落とした。指標定義シートの期間の注記を冒頭に書かせる ⑦ 題材の待ち行列に、準備の段で必ず止まる題材が需要の上位に残る (魚種別の漁獲量 6 件・コンテナ・パイロットの年収は県が 47 に満たない。`gap-commuters-to-other-prefecture` は `app/ranking` の値が 404)。待ち行列を作る段で同じ判定を掛けて外す。
- **次 (実行順)**: ⓪ author prompt (`blog-article-prompt.ts`) に「題で『なぜ』を約束したら本文で答える。答えられないなら題を変える」と、地方区分・隣接の言及は prompt に渡した区分だけを使う指示を足す (残る blocker の多数) ① 型B 以外 (A / D2 / F) で 3〜5 本ずつ回し、型ごとの通過率と費用を CSV に貯める ② 通過率が低い型は critic の指摘を読んで author prompt (`blog-article-prompt.ts`) 側を直す (critic は緩めない) ③ PASS 分を `--ingest` で確定して develop へ push する (公開は週次計画の本数で人が決める)。
- **完了条件**: 型ごとに 5 本以上の実測が CSV にあり、既定の運転設定 (型・本数・rounds) を skill に書いている。

### [MUNI-WARD-MODE-READERS-01] 自前の統合版の地図 (`_city_dc`) を読む残り 2 か所を、データの単位を確かめてから WardMode の地図へ移す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: README とテストの案内を `_city` へ直す

- **背景**: `<県>_city_dc.topojson` は 23 区を特別区部 13100 の 1 つにまとめる。
- **未検証**: Remotion の人口コロプレスは値のファイル (`blog/population-choropleth/data/population-ratio-tokyo.json`) が R2 に無いため描画を確かめていない。移動フローの地図は localhost で見ていない (データの結び付きはスクリプトで確認済み)。
- **次**: ① 本番反映後、`/api/mf-topo/13` が 23 区を返し、移動フローの東京の地図で区ごとに色が付くかを確かめる ② 読み手が 0 になったので `_city_dc` の R2 からの削除を承認制で行う (`.claude/rules/r2-storage-design.md`「市区町村の境界」)。
- **完了条件**: `_city_dc` を読むコードが 0 件で、2 か所の地図で地域と形が対応している。
- **確認が要る (11-03 の棚卸し)**: 「`_city_dc` を読むコードは 0 件」とあるが、`git grep -l _city_dc` で `apps/web/src/app/api/mf-topo/[code]/route.ts` と `apps/remotion/src/features/population-choropleth/usePopulationData.ts` が出る。コメントだけか実際に読むかを確かめる
- **削除の前に直す案内 (2026-11-24 の棚卸し)**: `packages/gis/src/geoshape/README.md` (32・44・47・74 行目) とジオシェイプの URL ビルダーのテストが、今も `_city_dc` の統合版を正規の形として案内している。R2 から消す前にこの案内を分割版 (`_city`) へ直す
- **本番の確認 (2026-11-25)**: `https://stats47.jp/api/mf-topo/13` は 200 で、23 区 (13101〜13123) が個別に入り 13100 は無い。`_city_dc` の path を組み立てるコードが `packages/gis/src/mlit/utils/mlit-r2-path.ts` (wardMode が merged のとき)・`geoshape-url-builder.ts`・`geoshape-r2-path.ts`・`build-national-city-topology.mjs` に残るので、「読むコードが 0 件」はまだ成り立たない。移動フローの地図の色と Remotion の描画は未確認。
- **進捗 (2026-11-25・d76f853af)**: 呼び手の無い `fetchAllCitiesTopology` と全国の統合版 (jp_city_dc) の path を消した。残る読み手: `build-national-city-topology.mjs` (`npm run gis:national-city-topology` が R2 の jp_city_dc.topojson を取得し、`apps/web/public/municipalities.topojson` の生成元になっている)。これがある限り R2 の `_city_dc` は消せない。`fetchMunicipalityTopology` の既定値 merged は公開 API なので変えていない。
- **2026-11-30 の 1 段 (8232ee8b0)**: `packages/gis/src/geoshape/README.md` の案内を分割版 `_city` を正規に直し、テストのコメントで統合版の URL を固定するだけと明記した (vitest 19 件通過)。残りは実行時の経路: `geoshape-url-builder.ts`・`geoshape-r2-path.ts`・`mlit-r2-path.ts` の merged 経路と `.claude/scripts/gis/build-national-city-topology.mjs` の `jp_city_dc` の取得。これが済むまで R2 の `_city_dc` は消せない

### [BLOG-STACKED-MOBILE-WEB-01] 積み上げ棒のスマホ用 SVG がサイトで使われない
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [起票:2026-10-28] [領域:サイト]

- **済 (2026-10-28)**: svg-builder の積み上げ棒に `layout: "mobile"` を足し、`apps/web/src/features/blog/lib/responsive-chart.ts` が `-stacked`・`-breakdown`・`-composition` も 639px 以下で `-mobile.svg` に切り替える (読み込めなければ横長に戻す。テストで固定)。
- **残り**: ② 公開済みの積み上げ棒 (約 4 枚) を作り直して前後を比べ、R2 へ上げる (承認が要る)。実機・localhost での見た目は未確認。
- **完了条件**: 積み上げ棒の `-mobile.svg` がある記事で、639px 以下の表示がスマホ用に切り替わる。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: テストで固定済み

### [CHART-TYPE-ROLLOUT-01] 統計の図を種類ごとに 1 つの型から作り、サイト・note・SNS で同じ型を使う
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-04] [領域:サイト]

- **ゴール (2026-11-05 オーナー決定)**: 統計の図は種類ごとに 1 つの型から作り、サイト・note・SNS で同じ型を使い、型から外れた図は機械が止める。公開中の記事の差し替え (`NOTE-FIGURE-ROLLOUT-01`) と記事の修正 (`NOTE-FIGURE-FIX-01`) は含めない。
- **オーナー決定**: レーダー・サンキー・ウォーターフォールも型として持つ (2026-11-06。台帳は `image-templates.json` の `fit`)。動画はランキングのショートとバーチャートレースだけ残す (2026-11-06、`sns-content-standards.md` §2-4)。棒は上位と下位のカード 1 つ、タイル地図は都道府県だけ、地図は都道府県版と市区町村版、組み合わせはコード図、月別はグループ棒の型を使い、市区町村の図は `AreaScope` を必ず持つ (2026-11-05)。
- **済み**: 全 15 種の見本がオーナー確認を通り、`generate-article-charts.ts` は全て型で描き `--validate` が型外を止める。
- **残り**:
  - `generate-kakei-charts` を型へ移す。見せ方が変わるのでオーナーの判断が要る。
  - Instagram の `CorrelationScatterSlide`・`RankingTableSlide`、`render-article-pilot.ts`・`quick-still --layout` の試作の経路、Kindle の `ranking-databook.ts` を型へ移す。
  - 箱ひげの見本を管理画面の型の見本へ登録する (PNG は非公開 R2 へ置くので Mac で行う)。
  - 使われなくなった svg-builder の関数と `blog-svg-chart-standards.md` の説明を削除する。
  - 型から外れた図を止める検査を全媒体へ広げる。散布図の `audit-chart-axes.ts` は名前に scatter を含む図しか見ていない。
  - 残りの動画を静止画と同じ土台へ載せる (未着手)。
  - 地図の色の解決 (`choropleth.ts`・`choropleth-diverging.ts`・動画ごとの配色) の重複を別に扱う。配色の台帳を通すと公開画像が変わる。
  - 旧い棒・タイル地図・散布図の残りを同じ段階で扱うかは、オーナーの判断を待つ。
  - 配色の台帳がサイトの地図へ届くのは、main マージ後に `item.json` を作り直してから (main マージは未実施)。
- **未確認**: 変更後の動画と SNS 画像の見た目。Mac で `RankingInstagram-Table`・`MigrationFlow-Reel` を描いて確かめ、動画のコマを確認ページの見本に足す (`npm run review-videos --workspace remotion`)。バーチャートレースの値は 5 桁まで出るので、桁数の上限はオーナーの見た目の確認で決める。
- **棚卸し (2026-11-05)**: 公開中のブログの図 2,127 枚のうち型の印が無いのは 492 枚 (旧い棒 175・要点カードと工程図 124・折れ線 86・五分位の棒 59 ほか)。公開中の図の差し替えは `regenerate-blog-svgs.yml` を動かすまで起きない。負の値を含む棒 (`isSignedBar`) は型が未対応。
- **止まる場面**: 型の見本の確認と main へのデプロイ。
- **完了条件**: ① 図の種類ごとに型が 1 つあり、管理画面で見本を確かめられる ② 各媒体の生成処理がその型を使い、旧い描画処理が残っていない ③ 新しく作る図が型から外れると検査で止まる。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: Instagram 系は後回し、型外を止める検査を先に / なし
- **観測 (2026-12-12・#1295 の SNS 画像の週次確認)**: Instagram の型で、地域の範囲の注記 (東京都＝都区部) と「順位は高低で良し悪しではない」が画像に出ず本文にしか無い。カードの注記が 1 文字だけ次の行に残る折り返し、項目 3 件のスライドで下半分が空く余白も出る。SNS 再開時に Instagram の型を直すとき、注記の欄と折り返しの規則を型に持たせる。

### [BRAND-PROBLEM-FRAMING-FOLLOWUP-01] 「元県庁職員」を外した訴求の差し替えで残った後片付けと、本番への反映
タグ: [コンテンツ品質] [種類:改善] [実行:ユーザー] [起票:2026-12-02] [領域:商品] [待ち:判断]

- **起点 (2026-12-02 オーナー決定)**: 訴求を経歴から課題解決へ移した (memory `feedback_brand_problem_not_career`)。SNS の bio 3 つ・note 自己紹介記事 (`pinned-intro`) のタイトルと表紙・サイトの肩書きと体験記への導線・正本ドキュメントは差し替え済み (サイトの変更は main に未反映)。
- **2. 旧 renderer 用の文言**: `.claude/scripts/note/catalog/cover-designs.ts` の `NOTE_COVER_COPY['pinned-intro'].subline` と `generate-cover-refresh.ts` の intro の `detail` に「元県庁職員がつくった統計サイト」が残る。直しても他記事の制作仕様の SHA と validate を壊さないと確かめてから直す。
- **3. 制作内容を CLI から直す入口が無い**: 副題の保存は管理画面専用 (`saveCoverProduction` は server-only) で、今回は `updateCoverLedger` を直接呼ぶ使い捨てのスクリプトで代えた。同じ変更がまた要るなら `note:cover-production` に保存のサブコマンドを足す。
- **4. 触らなかったもの (判断待ち)**: 自己紹介記事のハッシュタグ「#県庁職員」など、X の固定ポスト (実物は「claude codeを使って２週間で作成しました。」で、正本の文案と違う)、X と note のヘッダー画像 (旧デザイン)。
- **完了条件**: 2〜4 を直すか見送るかが決まる。サイトの変更が main に出て、本番の `/about` と運営者カードに「元県庁職員」が無いことを確かめる。

### [NOTE-OWNER-ACTIONS-01] note の画面でオーナーだけができる操作と判断をまとめて済ませる
タグ: [コンテンツ品質] [種類:改善] [実行:ユーザー] [起票:2026-11-13] [領域:チャネル] [待ち:判断]
- **2026-12-04 前提の変更**: 有料マガジンは止めるので、マガジンを作る項目は進めない。

- **起点 (2026-11-13)**: note の下書きの削除・マガジンの作成と記事の追加・下書きを捨てるか公開するかの判断が 5 枚のカードに散っていたので 1 枚に集めた。
- **1. 残った下書きを削除する**:
  - 題名なしの `n0ae79d01a60b`・`nbb8ef52bd1ff` (2026-11-05 の公開中にブラウザが落ちて残った)。
  - 空・途中の `n6c6e1708a2a1`・`n7f3aa1bb55b8`・`nb2b302a56c8c`・`n706d8699fcd7` ほか (教材の note 92 本の公開で失敗した回の残り。下書き一覧で公開済みの記事と照合してから消す)。
  - 公開済みの `c-kita-kanto-fiscal` (https://note.com/stats47/n/n56eb35145c32) に付いた未公開の下書き (2026-11-13 夜、`http://` → `https://` の更新の送信が終わらずに残った。公開版は変わっていない)。編集画面で下書きを破棄する。記事は消さない。
- **2. 下書きを捨てるか公開するかを決める**:
  - `recovered-n144d350fc14e` (沖縄の出生率): 以前から未公開の下書きがあり、目次の設定が公開版と違うので更新の道具が止まる。旧文言のカードが 4 枚残っている。
  - ハッシュタグの置き換えで止まっている 6 件 (詳細は `NOTE-HASHTAG-ROLLOUT-20261003`): 有料 2 件は対象外になった (`paid-n92b846280d1a` は 2026-12-04 に削除、`paid-nfe2c65e669a8` は台帳に無い)。無料 `recovered-n03e45e40d3a7`・`n144d350fc14e`・`n3908e5981967`・`n48dff1df249f` は編集画面で下書きを破棄する。あわせて、エディタがリンクカードの行き先を旧ブログ URL の転送先へ書き換えるのを許すかを決める。
- **3. マガジンを作り、記事を追加する**:
  - 「都道府県ランキング｜情報通信」(`s47-ict`) を作り、URL を `data/note/magazines.json` の `noteUrl` に記録する (Claude へ URL を伝えれば台帳は直す)。`b-ref-prc-a20`・`b-ref-prc-a24` を追加する。API での作成は 201 が返っても一覧に現れなかった (カバー画像が必須の可能性。未検証)。「国際・外国人」(`s47-international`) も作るかを決める。
  - `a-annual-paid-leave-11-days-or-more-ratio`・`a-manufacturing-industry-annual-income` を、台帳が期待するマガジン `m4709a61adf77` へ追加する (11-07 の回遊監査の `missing_magazine_membership` 2 件)。
- **4. 指標を足すかを決める**: `b-ref-dev-a05`・`a09`・`a15`・`a40` は、問いが求める指標 (子育て世帯の貧困率・通学時間と進学率・最新年の貯蓄・自家用車で通う人の割合) が無く、答えの一部を「このデータでは判断できない」としたまま公開した。
- **別のカードで決めるもの**: 同じ記事が別 URL に複数回公開されている 8 組は `NOTE-PUBLISHED-DUPLICATES-DECISION-01`。
- **完了条件**: 1〜3 の操作が済み、`npm run weekly:audits -- --only note-circulation` で `missing_magazine_membership` が 0 件、ハッシュタグの `--audit-only` で `draft_blocked` が 0 件。4 は決めた内容を、足すなら指標のカードに、足さないならこの行の削除で記録する。
- **4. 指標を足すか決める (2026-11-24・旧 REFERENCE-EXPANSION-NOTE-01 の ③)**: `b-ref-dev-a05`・`a09`・`a15`・`a40` は問いが求める指標 (子育て世帯の貧困率・通学時間と進学率・最新年の貯蓄・自家用車で通う人の割合) が無く、答えの一部を「このデータでは判断できない」としたまま公開した。

### [NOTE-FIGURE-ROLLOUT-01] 公開中の note 記事の図を共通の型へ差し替える
タグ: [コンテンツ品質] [種類:改善] [実行:別環境] [起票:2026-11-05] [領域:チャネル] [待ち:ログイン]

- **本文と数値の食い違い (2026-12-04 観測、`npm run note:figures` が出す。変更の前後で同じ 2 件)**: `a-kakei-yamagata` の本文「山形…42 位」が data では 4 位 (utilities-expenditure-ratio-multi-person-households 2024)、`b-kakei-advancement-employment` の本文「秋田…27.1%」が data の 49.4% と 1.8 倍違う (high-school-advancement-rate 2023)。本文と data のどちらが正しいかを出典で確かめ、本文なら直して update する。
- **起点**: `CHART-TYPE-ROLLOUT-01` から切り離した反映の作業。型が新しくなっても公開中の note の画像は旧いままである。
- **道具**: `update-note-body-figures.mjs` が公開版の本文の画像だけを替える (文章・カード・タグ・カバーは変えない)。有料記事は止める。
- **制約**: 会社の PC では Node からの note API が i-FILTER で止まる (503「ブロックされました」)。ブラウザの経路へ付け替えるかは未決なので Mac で実行する。2026-11-13 の切り分け (実測): 503 の出どころは Playwright の直接リクエスト (`ctx.request`) だった。同じ公開 API の GET が、プロキシ指定なしの `ctx.request` では 503「ブロックされました」、`proxy: { server: HTTPS_PROXY }` を付けると 200、ブラウザのページ内 `fetch` は元から 200。`lib/note-session.mjs` の `launchContext` が `HTTPS_PROXY` のある環境でだけ context にプロキシを渡すように直し、会社の PC から本文のリンク置換 4 本を公開できた (`NOTE-CIRCULATION-LINK-FIX-01`)。同じ夜の続きの 3 本は、編集画面が開かない・更新の送信が終わらない失敗で止まった (読み戻しでも接続タイムアウトが出ており、通信が不安定だった。原因がプロキシ経由のブラウザの遅さか一時的な不調かは未確認)。素の Node `fetch` で読む箇所は、memory `proxy-preload-for-fetch-scripts` の preload と `NODE_EXTRA_CA_CERTS` を付けて流す。
- **[仮説] 画像のアップロードも会社の PC から通る**: 画像の presigned POST と S3 への POST も `ctx.request` から送る (`patch-note-paid-landing.mjs` の `uploadImage`) ので、11-13 の 503 は同じ原因の可能性がある。S3 の宛先がフィルターで別に止められている可能性は残る。**検証コマンド**: 上の preload と証明書を付けて `node .claude/scripts/note/update-note-body-figures.mjs --key a-maximum-temperature` (dry-run) → 差分が画像 3 枚だけなら `--commit`。**検証期日**: 2026-11-20。**判定**: `UPDATED` と 4 項目の検査が通れば仮説を支持し、このカードと `PRODUCT-LP-SHOWCASE-01` の「Mac で実行」を外す。アップロードで 503 が出れば棄却し、`[実行:別環境]` のままにする。R2 の書き込みも Mac で行う。有料記事の添付は 1 日 10 回まで。実際の更新はまだ一度も動かしていない。
- **次 (Mac で実行。更新はオーナー承認済み)**: `git pull` のあと、次の順に行う。
  1. `npm run note:session:check` で口座が stats47 と確かめる。
  2. `node .claude/scripts/note/update-note-body-figures.mjs --key a-maximum-temperature` で dry-run し、画像 3 枚だけが変わると確かめる。
  3. 同じコマンドに `--commit` を付けて更新する。`UPDATED` と 4 項目の検査の成功を確かめる。
  4. https://note.com/stats47/n/n91e96edf3950 をスマホ幅で開き、3 枚の表示と文字の読みやすさを確かめる。
  5. 正本を入れ替える: `npm run note:article -- checkout a-maximum-temperature` → `node .claude/scripts/note/render-ranking-images.mjs a-maximum-temperature` → `npm run note:article -- save a-maximum-temperature`。
  6. 問題があれば旧画像へ戻す。旧 URL は本文の 3 枚 `1785758058-E56siOjDtpzWauISgHe3knN0.png`・`1785758073-0DMrteVW2nJZR4AIU3d87aBO.png`・`1785758089-gziOwk519uFJ7KEAvBspbjh0.png` (`https://assets.st-note.com/img/` の下)。
  7. 見え方が良ければ、残りのランキング記事へ広げる前にオーナーへ確認する。
- **完了条件**: 型にできるランキング記事の公開版の図が新しい型になり、更新後のページを確かめた。対象と本数は最高気温の結果を見てオーナーと決める。
- **進捗 (2026-12-02・オーナー決定「データの図すべて」・1 日の上限なし)**: ランキング記事 97 本の本文の図を型 (1080×1350) へ差し替えた。chart-data あり 31 本 (最高気温を含む) と回収記事 66 本。全件で画像・本文不変 (外した図以外)・タグ・公開の 4 検査が通過し、旧 URL→新 URL は `data/note/figure-updates/<key>.json` (台帳 `note.figure-updates`)。回収記事は記事の年の R2 の値から固定コピー (`chart-data.json`・`_meta.source: recovered-fixed-copy`) を作り、本文の 1 位・47 位と照らしてから差し替え、下位5 の画像は外して a-* と同じ 3 枚の構成にした (`plan-recovered-figures.mjs`)。型の不具合 3 点 (長い単位・桁の多い凡例・空の単位。合計特殊出生率は単位を出さない) も直した (4cd380679)。
- **残り (実行順)**: ① 止めた 7 本: 未公開の下書きがある `recovered-n36624f1c4134` (オーナーが note で下書きを消すか公開するか決める)、本文の 1 位の行の形が違い照合できない 4 本 (`recovered-n04d95ae14bc1`・`recovered-n48dff1df249f`・`recovered-n80e58a01f660`・`recovered-nf962c6702b93`)、地域別の画像が無い `recovered-n5ced125edb74`、本文が 2 回入っている `a-general-households` と `recovered-ncbed56eb7c3d` (後半を外してから差し替える) ② 家計などの図 243 枚: オーナーが `/channel/image-library?q=MOBILE-PILOT-01` の型の候補を採択してから (`NOTE-BODY-QUALITY-PILOT-01`) ③ 段落が単語の途中で切れている記事 (無料ランキング記事 103 本の機械検査で 91 本に候補。見出し風の 1 行も拾うので要確認): 直すかをオーナーが決める ④ 回収記事の R2 の正本の draft.md は旧画像 (下位5 を含む) を指したまま。固定コピーから画像は再現できるが、本文の正本と公開版の差は残る。
- **2026-11-11 実測 (`npm run note:published:audit`・公開 439 本を公開 API から全件取得・取得失敗 0)**: 無料のランキング記事 103 本のうち、公開版の本文画像が型 (1080×1350) の記事は 0 本。実物は 1080×1080 + 1200×630 が 101 本。103 本のうち 72 本は回収した旧記事 (`recovered-*`) で `chart-data.json` が無く、今の `render-ranking-images.mjs` では作れない (R2 の値と記事の年から固定コピーを作る手順が要る)。旧記事は上位 5 県・下位 5 県の同じ図を 2 か所に貼っており、同じ画像の重複は全体で 111 本。進捗は `data/note/published-audit-latest.json` の `ranking_image_not_type` の本数で追う。
- **進捗 (2026-12-02 続き)**: 止めた 7 本のうち 5 本を直した。照合の文の形が違った 2 本 (`recovered-n04d95ae14bc1`・`recovered-nf962c6702b93`) と地域別の画像が無いゴルフ (`recovered-n5ced125edb74`) は、固定コピーの 1 位・最下位が本文と一致することを確かめてから見出しで枠を決めて差し替えた。総人口と人口密度の 2 指標の `recovered-ncbed56eb7c3d` は本文の重複ではなかった (定型文の繰り返しを検査が拾った) ので、2 指標分の図を差し替え、固定コピー 2 つを正本に保存した (人口密度の単位は指標定義と同じ「人」。分母 1km²当たりは題名と `denominator` が持つ規約: unit-semantics-standards §4。いったん「人/km²」で出した図は 12-02 に「人」へ差し替え直した)。`a-general-households` は本文が 2 回入っていたので、R2 の正本と一致する前半を残し、後半から「次に読む」の節だけを付け直してから図を差し替えた。**残り 2 本**: `recovered-n48dff1df249f` (日曜大工) は未公開の下書きがあり止めた (`recovered-n36624f1c4134` と同じくオーナーが note で下書きを決める)。`recovered-n80e58a01f660` (1人当たり県民所得 2020 年度) は本文の値 (東京都 5,214・沖縄県 2,167 千円) が今の R2 (5,204・2,179) と違う (県民経済計算の改訂とみられる) ので、図だけ新しい値にすると本文と食い違うため差し替えない。本文の数値ごと直すかはオーナーが決める。

### [NOTE-PUBLISHED-AUDIT-01] note 公開記事の採点を、意味の確認と修正までつなぐ
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-11] [領域:チャネル] [待ち:ログイン]

- **済み**: 採点 `npm run note:published:audit` (週次の上限 `.claude/config/note-published-baseline.json`)・手順書 `/remediate-note-published` を作り、旧文言のカードを 4 本反映した (`72bb33359`・`56bf179db`。)
- **オーナー決定 (2026-11-11)**: 「元データ」カードは行き先を変えず、文言を「関連するデータを手元で使う」に変える。商品が収録する指標を台帳に持たせる案は見送り、必要になれば足す。
- **今の数字 (2026-11-11)**: 公開 439 本・違反なし 222 本・59 点以下 20 本。旧文言のカード 102 本、型で作り直せる画像 8 本、`chart-data.json` が無く作り直せない画像 95 本、意味の確認 23 本。
- **次 (この順)**:
  1. `OGP-RANKING-CARD-BLOG-REPAIR-01` の②で、リンクカードの台帳 (`data/ogp/link-card-rollout.json`) を今の配信物で検証し直す。台帳が古く OGP 画像 1,606 種の SHA が違うので、記事の更新が公開後の検証で `FAIL` と出る。検証を緩めない。
  2. 測り直してから `/remediate-note-published dataset-card-wording 10` を流す (1 日 10 本まで・毎回 dry-run の差分を見る)。進み具合は採点の `source_card_unverifiable` の本数で追う。
  3. 道具が `FAIL` と出した記事は、公開 API (`https://note.com/api/v3/notes/<noteId>`) の `body` に新しい文言があり `has_draft` が false かを必ず確かめる。
  4. 画像は、先に `NOTE-FIGURE-ROLLOUT-01` の試行 1 本 (`a-maximum-temperature`) でスマホ幅の見え方をオーナーが見る。次に `ranking-image-type` の 8 本。95 本は R2 の値 (`app/stats/<key>/values.json`) と記事の年から `chart-data.json` を作る手順を先に足す (`.claude/rules/note-image-assets.md` の契約 3。年を読めない記事と 47 県がそろわない指標は対象外として一覧に残す)。値の誤りは `NOTE-FIGURE-FIX-01` の道具で直す。
  5. 意味の確認 23 本は、点数が低く閲覧の多い記事から週の上限を決め、`note-critic` に該当段落と 47 県の値だけを渡す。
- **オーナーが決める**:
  - `recovered-n144d350fc14e` (沖縄の出生率) は未公開の下書きがあり道具が止まる。下書きを捨てるか公開するかを note の画面で決める。
  - 県民所得の記事 (n80e58a01f660) の本文: 「中部 9 県のうち 7 県が全国平均を上回る」は 6 県が正しい。「全国平均 2,833 千円」は単純平均。「2023 年の TSMC 進出」は年の根拠が未確認。記事は 2020 年度で、サイトは 2021 年度を出している。
  - `s47-economy` の「このテーマのデータ」カードが P-01 を指している。P-02 へ替えるかを決める (`data/note/magazines.json` の `paidProductId`)。
  - タグは中央値 99 個 (上限 100)。意図した運用かを決め、違うなら採点の項目に足す。有料記事 98 本は本文が API に出ず型の寸法を測っていない。
- **道具の癖**: `update-published-navigation.mjs` は途中で止まると下書きが残り、次の実行が止まる。文言の置き換えは dry-run の `wouldRewriteDatasetWording` で見る。
- **完了条件**: 採点が週次で更新され、59 点以下の記事が 0 本になり、「元データ」カードの扱いが決まって台帳で確かめられる。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 台帳の再検証と dry-run の差分確認つき

### [BLOG-SCATTER-LABEL-SIDE-01] 散布図の県名が、点と重なる側しか試さず消える
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-05] [領域:サイト]

- **済み (2026-11-14・8b3b3363d)**: `apps/admin/lib/template-relationship-scatter.ts` が県名を、図の中央を向く側の横、反対側の横、上、下の順に試し、他の点・他の県名と重ならず枠に収まる最初の位置へ置くようになった。
- **残り**: 公開中のブログの散布図を新しい型で作り直し、R2 へ反映する。型の変更で県名の出方が変わる図が多い (git 管理下の 17 枚のうち 13 枚) ので、作り直した図のうち県名が変わったものを一覧にして目で確かめてから反映する。R2 への書き込みは CI の経路で行う。
- **止まっている理由**: R2 への書き込みは、バックログ処理の作業ツリーからは許可されていない。
- **完了条件**: 公開中の `university-advancement-capacity` の `capacity-vs-advancement-scatter.svg` に京都府・奈良県・香川県の名前が出ていて、作り直した散布図に県名どうし・県名と点の重なりが無い。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 17 枚中 13 枚が変わる・目視の後に CI で反映

### [BLOG-SCATTER-SOURCE-YEAR-01] 散布図の source.json の年が、図の点と見出しの年と食い違う
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [起票:2026-10-28] [領域:サイト]

- **証拠 (2026-10-28)**: `safe-driving-5-features/aging-fatality-scatter` は source.json の `year` が 2023 だが、点と見出しは 2024 年の値 (図の年の取り直しの照合で発見)。
- **次**: 散布図の点を R2 と照合して年を決める関数 (`lib/refresh-chart-year.mjs`) で公開済みの散布図を一括で調べ、source.json の年と食い違う図を一覧にして直す。
- **完了条件**: 公開済みの散布図で source.json の年と点の年の食い違いが 0 件。
- **調査結果 (2026-10-28・公開 609 記事を読み取り)**: 散布図 196 枚のうち両軸の点が R2 と 95% 以上一致したのは 140 枚。うち source.json の年と一致 66・**食い違い 4**・year 無し 70 (59 は kind `correlation`)。照合できない 56 枚 (点なし 28・どの key/年とも一致しない 16・key なし 9・同じ指標の 2 年 3)。食い違いの 4 枚: `safe-driving-5-features/aging-fatality-scatter` (year 2023 → 点は両軸 2024)、`vacant-house-crisis/vacant-aging-scatter` (2023 → x 2024 / y 2023)、`fertility-fiscal-nexus/fiscal-fertility-scatter` (2022 → x 2022 / y 2023)、`housing-cost-livability-trend/rent-floorarea-scatter` (2024 → x 2024 / y 2023)。両軸の年が違う 3 枚は year 1 つでは表せない。照合関数が略した「京都」を「京」にして外していた不具合は直した (`refresh-chart-year.mjs` の `prefKey`・テストで固定)。
- **次**: ① 両軸の年が違う図の source.json の書き方 (`xYear`/`yYear` を足すか) を `blog-data-schema.md` §1.5 で決める ② 4 枚の source.json を直して R2 へ上げる (承認が要る) ③ kind `correlation` の 59 枚は `scatterAxisKeys` が `base`/`pair` を読まず、`SCATTER_SOURCE_KINDS` にも無いので年の照合と取り直しの外にある。対象に足すかを決める。
- **2026-11-30 オーナー判断 (判断表)**: 足す。理由: 4 枚中 3 枚が両軸で年が違う

### [MUNI-FUTURE-BURDEN-DASH-01] 将来負担比率の「―」(将来負担が無い) の団体を理由つきで示し、23 区の注記も直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:データ] [進行中]

- **証拠 (2026-10-28)**: 健全化判断比率の「―」は「将来負担が無い (基金などが将来負担を上回る)」の意味 (東京都 別紙2 の備考 https://www.metro.tokyo.lg.jp/documents/d/tosei/13_02_223)。
- **済み (`f9d38ed036`、main に入っている)**: metric config に `absentValueReason` を足して `future-burden-ratio-city` に設定し、純粋関数 `municipalityAbsenceNote` (`packages/ranking`) が全国版と県別ページに「全国の816自治体は、将来負担が無く…このランキングに含まれていません。」
- **見送り**: 「―」の団体を 0 として順位に入れる案は、「比率 0%」と誤読されるので採らない。居ない団体の一覧表示は作っていない。
- **次**: 本番で `/municipalities/ranking/future-burden-ratio-city` と `/municipalities/ranking/future-burden-ratio-city/13000` の注記を確かめる。
- **完了条件**: 将来負担比率のランキングで「―」の団体が理由つきで表示され、23 区の注記が実際の理由と一致し、テストで固定されている。→ コードとテストは満たした。本番での表示確認だけが残る。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: なし。理由: 全国版は本番で確認済み・東京都版で見つからない
- **本番の確認 (2026-11-30)**: 全国版 `/municipalities/ranking/future-burden-ratio-city` は 200 で「全国の899自治体は、将来負担が無く…このランキングに含まれていません。」と「比較対象は市・町・村と東京23区です。」が出ている。県別 `/13000` は 410 だが、県別ページを持つのは `hasPrefectureRanking` の 10 指標だけでこの指標は対象外なので設計どおり (birth-count・population-city の `/13000` も 410)。完了条件は満たした。[進行中] の印があるので閉じるのは持ち主に任せる

### [MUNI-STATIC-MAP-PILOT-01] 検索に出すページの地図を静的な画像にし、操作できる地図は noindex の別ページへ分ける試験
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-10-28] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 代表 3 URL の PSI と LCP 要素の記録

- **決定 (2026-10-28 オーナー合意)**: `docs/01_技術設計/03_情報設計.md`「静的な地図と操作できる地図」。検索に出すページは `packages/svg-builder` の choropleth で静的に描き、D3 の地図は「地図を操作する」で移る別ページ (noindex・sitemap 外) に置く。
- **未確認**: 表示速度が良くなるか。過去に「LCP 要素を特定せずに直して効かなかった」例がある (memory `feedback_lcp_optimization`)。
- **次 (実行順)**: ① 代表 3 URL (`/ranking/total-population`・`/municipalities/ranking/manufacturing-shipment-amount`・`/municipalities/ranking/manufacturing-shipment-amount/23000`) の PSI と LCP 要素を記録する ② 市区町村の全国地図 (1,741 区画) を静的 SVG にしたときの大きさを測る (ページの重さの予算 900KB) ③ 1 ページ種別で切り替え、前後の PSI を比べてから広げるか決める。
- **停止条件**: LCP が地図でなく、静的化で LCP・TBT とも変わらないなら広げない。
- **完了条件**: 試験した 1 ページ種別の前後の PSI と判断 (広げる・止める) がこのカードか improvement log に書かれている。

### [MUNI-DESIGNATED-CITY-WARDS-01] 政令指定都市の統合 / 分割のフラグと地図の修正を本番に出し、東京 23 区と行政区の内訳を本番で確かめる
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-28] [領域:データ] [進行中]

- **決定**: `docs/01_技術設計/03_情報設計.md`「政令指定都市の表示 (統合 / 分割のフラグ 1 つ)」。
- **済み (2026-10-28・develop)**: ① 地域の分類にフラグ (`resolveWardModeAreas`・`listSpecialWardCodes`。)
- **次 (承認が要る)**: ① develop→main のマージ (データブックはデプロイ時に作り直されるので、内訳はデプロイで本番に出る) ② 本番で東京都の地図 (`/municipalities/ranking/per-taxpayer-income/13000`) と横浜市のページ (`/areas/14000/cities/14100`) を確かめる。
- **完了条件**: 本番で東京都の地図の 23 区に色が付き、政令指定都市のページに行政区の内訳が出ている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 本番反映。理由: デプロイ時に作り直されて本番に出る

### [MUNI-KOSODATE-RANKING-01] 子育て世帯の住む市選びに向けて、子育て系の市区町村ランキングを5〜10ページ足し、8週で検索の反応を見る
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **読者の課題 / HARM**: 引っ越し・家の購入を考える子育て世帯が、近隣2〜4市のどこが子育てしやすいか決められない (M: 住居費・支援、R: 家族、H: 小児医療)。個人は払わない前提で、AdSense と無料系の導線で回収する (保険・不動産の案件は出さない)。
- **需要の証拠**: Yahoo!知恵袋に約1,737件、サジェストに「子育てしやすい市町村ランキング」。県版の子育てランキングは平均1.27位・CTR 40%。**市区町村版で同じ順位が取れるかは未検証**。
- **子カード (実行順)**: 🔴 `MUNI-PREF-RANKING-ROUTE-01` (県名×市区町村のページ・先に作る) と 🔴 `MUNI-KOSODATE-METRICS-01` (指標) → 🟡 `MUNI-KOSODATE-RANKING-01` (公開と内部リンク)。続きは `MUNI-ROUGO-CARFREE-01` (EXP-009) → `MUNI-IJU-COMPARE-01` (EXP-010)。
- **指標**: 子育て向けの 9 指標を決め、待機児童率と住環境 2 指標は 2026-11-01 に公開済み (PR #1204)。こども医療費助成は 9 割が同じ対象年齢のためランキングにしない。
- **次 (実行順)**: ② cron 生成でランキングを5〜10ページ足す ③ 県版の子育て記事・ランキングから市区町村版へ内部リンクを張る (`MUNI-KOSODATE-RANKING-01`) ④ 8週後に判定する。
- **判定 (8週)**: 該当ページの GSC 28日表示 3,000 以上、かつ1ページあたり PV が市区町村ページ平均 (44.7) 以上なら、近隣市比較ページを自動生成で広げる。下回れば止める (手作業の記事量産には移らない)。
- **ページの形**: 市単位の検索は細い (推定 月56「子育てしやすい市」) ので、「県名×市区町村ランキング」の形にする (推定 月2,320「子育てしやすい街ランキング」。調査 §8)。
- **続き**: 型ができたら、同じ型で老後 (EXP-009、車なしで暮らせる町を3ページ) と移住 (EXP-010) を同じ基準で試す。
- **関係**: 市区町村ランキングの拡充は `MUNI-RANKING-EXPANSION-01`、市区町村ページの本文は `MUNI-CITY-PAGE-SNIPPET-01`。
- **完了条件**: 8週の表示・PV が記録され、拡大・停止のどちらかをオーナーが決めた。
- **統合 (2026-11-13)**: `MUNI-KOSODATE-PAGES-01` をこのカードへ統合した。
- **2026-11-30 オーナー判断 (判断表)**: 進める。理由: 判定の基準が決まっている
- **県内ページの段階公開 (2026-12-08)**: 県名×市区町村のページは約 100 指標ずつ段階で出す。進め方と判定は `MUNI-PREF-RANKING-WAVES-01`。

### [PPTX-RANK-ORDER-01] 商品パックの PowerPoint で「上位 10」の棒グラフの 1 位が一番下に並ぶ
タグ: [収益化] [種類:不具合] [実行:対話] [検証:npm run test:run --workspace=@stats47/product-factory] [起票:2026-10-28] [領域:商品] [待ち:ログイン]

- **済み (2026-11-14・b7cbbab2c)**: addBarChartSlide にカテゴリ軸の反転 (maxMin) と値軸を下に固定する指定を足し、単一指標とデータブックの出力でテストを固定した。
- **残り**: 13 パック (P-01〜P-12・P-14) の product.pptx を再生成し、Microsoft 365 PowerPoint で 1 位が一番上に並び、値軸が下に残ることを目視で確かめる。その後、note の有料記事の添付 ZIP を新しい版に差し替える (添付は 1 日 10 回まで。`project_note_attachment_upload_limits`)。
- **停止条件**: 添付の差し替えは有料商品の納品物を変えるのでオーナー承認の後。
- **完了条件**: 13 パックの PowerPoint で 1 位が一番上に並び、note の添付が新しい版に替わっている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 修正は b7cbbab2c で済み・差し替えはパック 13 本と同じ作業

### [MEDIA-CODE-IMAGE-REFERENCE-01] 画像台帳でコード例の画像記法を配信画像として数えない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-27] [領域:サイト] [待ち:ログイン]

- **済み (2026-11-14・`687ec20e9`)**: inlineSvgReferences がフェンス付き・インラインのコード内の svg を数えなくなり、実際の埋込 SVG の start/end/sha256/bytes/line は元の本文基準のまま保たれる。
- **残り (R2 の認証が要る)**: `/blog/cc-estat-03-population-bar` の画像の台帳を `sync-web-image-inventory.mjs` で再生成し、本番 HTML の img の集合と照合する。
- **完了条件**: 対象記事の台帳が本番 HTML の img の集合と一致する。

### [NOTE-CIRCULATION-RECHECK-01] note→ランキング回遊の着地 session を note.com 経由で取り直す
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-27] [領域:管理] [待ち:ログイン]

- **次**: GA4 サービスアカウント鍵のある PC で、その節の再現コマンドを /ranking/real-public-debt-service-ratio・/ranking/annual-sunshine-duration・/ranking/per-capita-prefectural-income-h27 に実行し、着地 session の合計を baseline (86/81/4 = 171、28日) と比べる。遷移先 note の view は dashboard 経路 28 日で置き直す。
- **完了条件**: `[target:]` に根拠付きの想定値を置いて improvements.md に戻すか、置けないなら本カードを削除して観測を打ち切る。起点記事 n04d95ae14bc1 の view 低下 (616 → 107) との対応も記録する。

### [STRATEGY-GATE-TABLE-01] 事業戦略 §5 のゲート表6行の通過・未達を管理画面に並べる
タグ: [収益化] [種類:改善] [実行:sweep] [検証:npm run test -w apps/admin] [起票:2026-10-27] [領域:戦略] [待ち:判断]

- **済み (2026-11-14・43aba4052)**: `/strategy/status` の「今週の判断」に事業戦略 §5 のゲート表6行を「通過・未達・判定元なし」で並べた。
- **残り (判断)**: トラフィック拡大の行は、何をもって通過とするかが未決なので「判定元なし」のままである。選択肢は、(a) 事業戦略 §6の T1〜T4 の表の閾値と KPI `site-pageviews` (`data/measurement-cycle/latest.json`) を比べて現在の段階を出す判定関数を `.claude/scripts/metrics/lib/` に作り、画面はその結果を読む、(b) この行は手順の規則であって通過・未達を持たないと決め、「判定元なし」を恒久の表示にする、の2つ。推奨は (a) で、根拠は、閾値 (月3万・10万・30万・100万 PV) と 28日 PV の実測がどちらも既に記録されており、判定関数を画面の外に置けばカードの禁止事項 (画面側で判定を作らない) を守れるからである。ただし「通過」をどの段階の達成とするかはオーナーが決める。
- **残り (判断)**: pilot ボードに合格・撤退の基準の列を出す (追記③)。基準がどの pilot カードにも事業戦略にも書かれていないので、オーナーが pilot ごとの合格・撤退の基準を決め、`data/business/experiments.json の pilot 欄` に項目を足すか事業戦略に書く。画面はそれを読むだけにする。
- **残り**: 商品横展開と B2B基盤の行は `STRATEGY-GATE-ADMIN-PILOT-01` が判定元を作ったら、`apps/admin/lib/strategy-gates.ts` の `SOURCES` の2行をその判定につなぐ。
- **完了条件**: トラフィック拡大・商品横展開・B2B基盤の3行が判定元を持つか、持たないことがオーナーの決定として記録されている。pilot ボードの各行に合格・撤退の基準が出て、基準が台帳に無い pilot は「基準なし」と表示されるテストがある。
- **2026-11-30 オーナー判断 (判断表)**: (a)。理由: 閾値と 28 日 PV が記録済み
- **2026-11-30 (f81a52ac3)**: ゲート表の 3 行に判定元をつないだ (テスト 5 件・admin の vitest 619 件通過)。実データでは、トラフィック拡大は未達 (W47 のクリック 3,401 / 4,000)、商品横展開は未達 (pilot 6 件すべてに停止基準が無い)。残り: オーナーの判断 3 点。①どの T 段階を通過とするか (`TRAFFIC_PASS_PHASE` は null) ②B2B 基盤に判定元を置かないことを決定として記録するか ③pilot ごとの合格・撤退の基準

### [ADSENSE-OVERLAY-AB-01] 自動広告のオーバーレイ形式 (アンカー → 全画面) だけを、広告インテントをオフのまま 1 つずつ A/B テストし、1,000 PV あたりの収益を上げる
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-28] [期日:2026-12-12] [領域:広告] [待ち:ログイン]

- **済み**: アンカーのみのテスト (id 7866855473613169、10-28〜11-04) はパターンが優位 (可能性99.5%・収益 オリジナル64円 / パターン232円・表示8,875・月+1,427円推定) で適用済み。 (参照: PR #1251)
- **基準値**: 停止前の1,000 PVあたり収益は自動広告込み¥22・手動枠だけ¥6.7 (事業戦略 §4.1)。スマホのランキングのCLSは0.224 (11-11・1回の測定)。
- **オーナー決定 (2026-11-11)**: 現在の設定 (アンカー・全画面・ページ内バナー・インテント オン、全画面の頻度10分) を続ける。body の `google-anno-skip` は外さず、サイドレールとMultiplexの自動広告はテストなしでオンにしない。出典書き換えのsmokeは毎週土曜05:30 JSTにも本番で回る (`post-deploy-smoke.yml`)。
- **次 (実行順)**:
  1. `data/adsense/history-formats.csv` (11-14以降) で形式別の収益を読み、全画面・ページ内バナー・広告インテントの寄与を分ける。
  2. スマホのランキングのCLSを、上部アンカーが出た回と出ない回で比べる。
  3. 1セッションあたりページ数をGA4の記録で確かめる。
  4. Cookie同意の帯をインテントのアンカーの上へ避ける修正 (`use-ad-intent-anchor-inset.ts`) を本番反映し、実物のアンカーで重なり0を確かめる。ブログ以外でアンカーが出ていないことも確かめる。
  5. 2026-11-25 に途中結果とGA4のページ数・CWVを記録する。
  6. 同じ型で全画面 (ビネット) を試す。自動適用は作成時にオフにし、`.claude/scripts/google-admin/README.md` の安全契約に従う。
- **オーナー判断待ち**: 11-04以降にサイト設定がパターンと違う形に広がった経緯の確認。インテントの文言の関連の弱さと、スマホ上部アンカーが画面の約半分を占める件を踏まえて続けるか。
- **判定**: パターンの1,000 PVあたり収益 (`ad-yield`・GA4 PVが分母) がオリジナルを上回り、1セッションあたりページ数とエンゲージメント率が-5%以内、ランキング詳細のCLS・LCPが悪化しないこと。勝っていても条件を外れれば「オリジナルを選択」で終える。
- **停止条件**: 出典の書き換えが1件でも出たら即オリジナルに戻す。ページ数が-5%を超えて落ちたら止める。管理画面でリンクが再びオンなら即 `isAdIntentAllowedPath` を常にfalseへ戻す。週次レビューで管理画面の3つの形を読む。
- **別件**: ブログ記事で `<div>` が `<p>` の子になるhydration警告 (広告枠が段落内に入る) が出る。本番で同じかは未確認。
- **完了条件**: アンカーと全画面の2テストの結果 (1,000 PVあたり収益・ページ数・CWV) が記録され、適用するかの判断が事業戦略 §4.1 に書かれている。
- **観測 (2026-11-23・PC で自動広告がほぼ出ない件)**: 原因はサイトのレイアウトや実装ではなく、Google が stats47 の PC に自動広告の設定を配っていないこと。`adsbygoogle.js?client=ca-pub-9055416085403520` を PC の UA と stats47 の Referer で取ると、末尾の埋め込み設定が `["ca-pub-…",null,1,null,[null,null,null,1],…]` (配置・形式・広告量が空) になり、スマホと iPad の UA では配置と形式 `[1,3,2]`・広告量 `[0.5,null,2,8,480,1]` が入る。4 回とも同じ。doboku-note (`ca-pub-8504035087322664`) は PC でも設定が入る。curl は DOM を読まないので、ページの作りでは変わらない。本番を同じブラウザの 1440px で開くと、stats47 は全画面 (`data-vignette-loaded`) だけが読み込まれ、アンカーの `ins[data-anchor-status]` と本文の自動挿入は 0、アンカーの広告要求も出ない。doboku-note は同条件でアンカー `displayed` と本文 1 枠。html/body の overflow は visible、スクロールはウィンドウ (`scrollingElement` の高さ 3,371px)。
  - **再現**: `curl -s -A "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36" -e https://stats47.jp/ranking/total-population "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9055416085403520" | tail -c 300` (UA を Android にすると設定が入る)
  - **再観測 (2026-11-27)**: 上の curl は PC (Mac の Chrome の UA) で配置・形式・広告量が空のまま、Android では配置 `SECTION#theme-indicators` と形式 `[1,3,2]` が入る。PC は W46 で 1,000 PV あたり ¥35 (スマホ ¥136)。管理画面の設定では直らないので、問い合わせの返答を待つ間は PC の配置を変えない
  - **補足 (2026-11-23 再調査)**: 5 ページ × 3 回と Windows の UA でも PC は全部空。旧アカウントの W31〜W33 も PC のアンカーは週 10〜30 表示で、10-28 のテストより前から PC だけ少ない。設定は Google がページを解析して作る (スマホの設定には `SECTION#theme-indicators` などの配置が入る) ので、PC のページの作りが Google の判断に効いている可能性は消えていない。見込み: スマホの 1 PV あたりの自動広告 (W46 アンカー 0.82・本文 1.30 表示) を PC の 7,840 PV と PC の実測単価 (アンカー ¥44・本文 ¥17〜28 / 1,000 表示) に当てると週 +¥460〜570、PC の 1,000 PV あたり ¥35 → ¥93〜107。
  - **管理画面の確認 (2026-11-23・オーナー承認で読み取り)**: stats47.jp の設定は自動広告・自動最適化ともオン、除外ページ 0 件、アンカー・全画面・PC のアンカー・PC の全画面・ダイナミックアンカーがオン。Desktop のプレビューでは下部にアンカーが出る。テストは 2 件とも終了 (アンカーのテストはパターン適用済みでパターンも PC のアンカーがオン、広告インテントはオリジナル選択済み)。値を変えずに「サイトに適用」は「何も変更されていません」で保存されない。同日の curl も PC は空のまま。管理画面の設定と配信が食い違うので、Google 側の判断として扱う。
  - **再観測 (2026-12-01)**: 同じ curl で、パソコンも Android も埋め込み設定の末尾が `["ca-pub-9055416085403520",null,1,null,[null,null,null,1],[null,null,[1,2]]]` になった。11-27 のパソコン (空) とも Android (配置 `SECTION#theme-indicators`・形式 `[1,3,2]`) とも違う形で、意味は未確認。配信が戻ったかは improvements `ADSENSE-DESKTOP-AUTOADS-01` で W48〜W50 の実測で判定する。
  - **次**: AdSense のヘルプへ curl の結果を添えて問い合わせる (オーナー)。
- **オーナー判断 (2026-11-16)**: 上部アンカーが画面上部を覆う UI 指摘 (`UI-FIX-GEO-ANALYSIS-LAYER-20261114`。/geo/layers/population-mesh の tablet-768) は、今は管理画面のアンカーも `/geo/layers` の広告も変えない。2026-11-25 の途中判定 (次の 2・3・5: アンカーが出た回と出ない回のスマホのランキングの CLS、1 セッションあたりページ数) で判定条件を外れたら、管理画面で上部アンカーを切る。`/geo/layers` だけを広告なしにする案は採らない (閲覧は W45 で週 約 100 PV・全体の 0.15% で効果が小さく、`ad-free-paths.ts` は GIS 台帳の利用条件から決める仕組みで、見た目の理由の手書きを入れないため)。
- **期日の引き直し (2026-12-06)**: オーナーの操作待ち。12-12 の週次レビューの承認待ちの一覧で可否を取る

### [TRACKED-SECRET-FILE-CHECK-01] 秘密情報らしい名前の追跡ファイル 2 本に、本物の秘密が入っていないかを確かめる
タグ: [インフラ・計測] [種類:不具合] [実行:ユーザー] [起票:2026-10-26] [領域:管理] [待ち:判断]

- **事象 (2026-10-26・GITIGNORE-AUDIT-01 の点検)**: `.claude/config/auth-credentials.json` と `apps/web/.env.development` が git で追跡されている。
- **次 (オーナー)**: 2 本を開き、パスワード・API キー・トークンの値そのものが入っていないかを確かめる。名前・置き場所・期限だけなら問題なし。値が入っていたら、その鍵を失効・再発行し、ファイルから値を抜いて追跡を続けるか ignore するかを決める。
- **完了条件**: 2 本に秘密の値が無いことを確かめた、または入っていた鍵を失効させて値を取り除いた。

### [OGP-RANKING-CARD-BLOG-REPAIR-01] ranking カード画像の残り 1,459 件の作り直しと、ブログ OGP の週次自動修復を止めている 1 記事の背景記録を直す
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-10-26] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 週次の OGP 監査の失敗ログ (run 42295351706) を読む

- **済み**: ランキングカードWebPは読み手が無かったので生成・週次修復・監査を止め (`990e1d6b9`、2026-11-14)、ranking分の作り直しは不要になった。
- **残り1 (ブログOGP)**: `app/blog/aging-rate-akita-vs-okinawa/ogp/generation.json` に `stats47-sha256` が無く、「R2 AI背景画像契約がmanifestと一致しません」でブログ全体の週次自動修復が止まる。この1記事の背景の記録を正す。
- **残り2 (リンクカード台帳のずれ)**: 2026-11-11 の実測で、台帳 (`data/ogp/link-card-rollout.json`・`link-card-sites-NNN.json`) の site-ogp 3,197種のうち1,606種が配信物のSHAと違い、1,591種が同じ。`record-site` はどのworkflowからも呼ばれず、週次の作り直しで台帳が置き去りになる。このためnote更新の道具が `Verified source image bytes changed` で失敗を表示する。2026-12-04 にも観測: 削除済み記事のカード外し 113 本のうち 55 本がこの表示で終わった (本文の書き換えと本文・価格・有料ライン・タグの検査は通った後の、最後の画像照合だけが失敗。公開 API で 110 本が想定どおりの本文と確認)。
  - 先に `gh run view 42295351706 --log-failed` で週次OGP image audit の失敗 (10-30 run 41122877579・11-06) の中身を読む。
  - `link-card-production.ts` に `resync-site [--dry-run] [--limit N]` を足す。git台帳だけを書き、配信中のmanifestを `manifestKey` ごとに1回取り、`kind`・`schemaVersion`・`variant: "ogp"` の `key` が `imageKey` と同じかを確かめる。違うentryだけ `?v=<sha256>` で画像を取り、SHAと1200×630を確かめてから `sitePublication` を書き換え、1件でも合わなければ一覧を出してexit 1にする。
  - runを確かめられない記録に `runUrl` を書かない。`runUrl` を任意にし `source: "live-manifest"` と `generatedAt` を持たせる案で、`Entry`・`link-card-ledger.mjs`・`.d.mts`・`runUrl` の読み手を同じ差分で直す。テストは `.claude/scripts/ogp/__tests__/` に足す。
  - `quality-suite-weekly.yml` の作り直しの後に同じサブコマンドを流し、台帳の差分をdevelopへ書き戻す。
  - そのあとnoteの残り102本を流す。台帳のSHAが変わると `s47_ogp` の版も変わり、本文のカードURLが書き換わる前提で差分を見る。
- **保留 (2026-11-11 オーナー判断)**: 別セッションの台帳整理が済んでから②を始める。再開時は `data/ogp/` と `.claude/scripts/ogp/lib/link-card-ledger.mjs` の形が変わっていないか先に確かめる。
- **確かめ方**: `--dry-run` の件数が11-11の実測 (違う1,606・同じ1,591) と大きく違わない。書いた後に `node .claude/scripts/note/update-published-navigation.mjs --slug recovered-n581a1409b2c9` (dry-run) を流し、トップ・`/ranking/final-education-university-graduate-school-ratio`・`/blog/university-advancement-capacity` のカードで公開後の検証が落ちない。
- **完了条件**: ブログのサムネイル工程が週次で成功し、リンクカード台帳が配信物と一致している (ranking分の条件は `990e1d6b9` で不要になった)。
- **2026-11-30 の確認**: 11-28 の週次監査 (run 46084997983) の欠落は ranking-ogp の 1 件 (commercial-and-neighborhood-commercial-area-ratio) だけ。11-30 に本番の og:image を GET すると 200 (last-modified 10-30)。手元の監査は R2 のランキング一覧を持たず 30 件しか調べられないので再現できない。12-05 の週次監査で同じ 1 件が残るかを見る。残れば監査が probe する URL と og:image の URL の違いを調べる
- **2026-12-03 の観測**: `quality-suite-weekly.yml` は 5 回続けて失敗している (最後の成功 2026-10-25)。11-28 の run 46084997983 も段「OGP image audit (self-heal)」が exit 1 で落ちた。`/ops/workflows` の「cron の異常」に出る。

### [BLOG-AUTOMOTIVE-BIRTHDEATH-FOLLOWUP-01] 自動車産業の記事の題名と中身のずれ、出生と死亡の記事に残る critic の MAJOR 6 件を直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-26] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 図を 2024 年へ更新して critic の審査

- **済み (2026-11-25)**: 2 記事の書き直しを送り箱に published:false で置いた (quality-gate blocker 0・ci-factual-gate 通過・blog-critic PASS)。automotive は輸送用機械の県別出荷額の指標が R2 に無いので、題名と説明を全業種合計の製造品出荷額に合わせた (`79e44458b`)。birth-death は出典を R2 で確かめられない全国値 (出生率 1.20・人口置換水準・50歳時未婚割合・婚外子 2% 台・初婚年齢) を削って県別の値に置き換え、婚姻率と出生率の散布図を足し、本番で 410 の `/correlation` リンクを外した (`ba34bdb9e`)。
- **公開 (2026-11-25)**: 2 本をオーナー承認で再公開し、本番の h1 が新版になったことを確かめた (run 45503927335)。birth-death はこれで完了。
- **残り (automotive の続き)**: 背景画像 `assets/blog/article-backgrounds/automotive-industry-transformation-map.jpg` が自動車の絵柄のまま。critic の MAJOR 2 件 (図と本文が 2023 年のまま。R2 には 2024 年があり 2 位が大阪に替わる / `/blog/manufacturing-aichi-dominance` と第 1 節が重なる) は再公開の前か後に直す。
- **(旧) automotive-industry-transformation-map**: 輸送用機械の県別の図 4 枚を e-Stat から取り直せず外し、全業種合計の製造品出荷額で書き直したため、本文に自動車の数値が無く、題名「自動車産業の県別勢力図」とずれる。CI の app id で輸送用機械の県別出荷額を取り直すか、題名と背景画像を作り直すかを決める。
- **birth-death-gap-decline**: critic の MAJOR が 6 件残る。うち 2 件は全国値 1.20・50 歳時未婚割合・婚外子 2% 台の出典が R2 に無く未確認。
- **完了条件**: 2 記事で上の点が解消し、`quality-gate.mjs` が blocker 0・critic PASS。

### [NOTE-INS-IMG-HEADING-PLACEMENT-01] ins_img が見出し直前の段落をアンカーにすると画像が見出し直後へずれる
タグ: [種類:不具合] [実行:対話] [起票:2026-09-16] [領域:チャネル] [待ち:ログイン]

- **owner**: 未定
- **問題**: `.claude/scripts/note/editor-helpers.sh` の `ins_img` は、アンカー段落の「次の `<p id=>`/`<li>`」を挿入位置にするため、アンカー段落の直後が見出しだと画像が見出しの直後 (1 ブロック先) にずれる。2026-09-16 に b-kakei-* 8 本で `audit-note-figure-split.mjs` の misplaced 14 枚として発覚 (正しい画像なので公開は維持)。
- **試して失敗した案**: アンカー段落自身をクリックして段落末尾で Enter する変更は `b-kakei-necktie-decline` で misplaced が 1→2 に悪化して撤回した (原因未特定)。
- **次**: `BU state` の生ダンプ (`/tmp/ns.txt`) を見出し前後の段落で目視してから awk の抽出条件を組み直す。ライブの note エディタで最低3パターン (見出し直前 / 見出し無し / リスト直前) を実地検証してから全 note 記事へ展開する。
- **禁止**: ライブ DOM の実物を見ずに正規表現だけを推測で直さない (今回の失敗の再発)。
- **完了条件**: 見出し直前アンカーを含む記事で `audit-note-figure-split.mjs` の misplaced が 0。

### [KABEUCHI-AGENT-01] サイトと収益化をエージェント相手に「公開壁打ち」できる型を作り、1回目をやる
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:戦略]

- **やりたいこと**: 運営者が相談者になり、エージェントを壁打ち相手（発想を広げる役）にして、stats47 のサイトと収益化の悩みに1時間で「その手があったか」を出してもらう。参考は GO 三浦崇宏×SHOGUN BURGER の公開壁打ち（The Solutions・2026-10-20 配信 https://pody.jp/player/IYyZ3oo32EztDR6WbOCS/YHBVBosHdRX59xygXsiM）
- **型（案）**: ① 悩みを2つまで聞く → ② 前提を読む（GA4・GSC・販売実績・共通事業方針・既存の戦略文書）→ ③ 第一印象を先に言う → ④ 質問で3〜4往復掘る → ⑤ 勝ち筋を4〜6個、すぐ試せる順に出す（各案に「読者の課題／HARM／支払う理由／需要の証拠か未検証／次の検証」）→ ⑥ 記録し、やると決めた案をカード起票
- **相手役（案）**: 発想を広げる役のほかに、収益の一手を断定する役・「それにお金払う？」と突っ込む読者役を並べるパネル形式も試す
- **完了条件**: 1回目を実施して記録が残り、型をスキル化するか（毎回呼べる形にするか）を決めている
- doboku-note にも同じカードを起票済み（同時に回す）
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: スキルにせず、1 回目を対話で実施して記録する / なし

### [SSDS-YEARFORMAT-SOURCE-01] SSDS の指標生成器が年の区切りを一律「年度」で書くのをやめ、出典の期間から決めて検査で止める
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [検証:npm run validate:config --workspace=@stats47/data-configs] [起票:2026-10-21] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 件数最多の調査 (市町村税課税状況 16 件)

- **済み (2026-11-14・`e21739f37`)**: 年度で呼ぶ 4 調査 (学校基本調査・学校保健統計調査・児童生徒の問題行動・不登校等生徒指導上の諸課題に関する調査・建設工事施工統計調査) と、年で呼ぶ都道府県地価調査を surveyNaming に足した。
- **残り 1**: 判定できない 136 指標 (`data/estat/ssds-year-format/decisions.json` の undetermined)。件数の多い調査は、市町村税課税状況等の調 (7月1日) 16 件、全国家計構造調査と全国消費実態調査 計 32 件、地方公共団体定員管理調査 (4月1日) 8 件、完全生命表・都道府県別生命表 8 件、選挙結果調 8 件。調査の表題での年の呼び方を一次資料で確かめて surveyNaming に足す。呼び方が暦年だと、いま fiscal の指標 (地方公共団体定員管理調査の 8 件など) は calendar に変わるので、その指標を読む取り込みスクリプトのテストも回す。
- **残り 2**: 市区町村の指標 total-area-prefecture-ratio (#B01101) は、市区町村の表の項目名が「総面積（都道府県面積に占める割合）」で、都道府県の指標「面積割合（全国面積に占める割合）」と分母が違う。市区町村の指標の計算式は公開ページに無いので、yearFormat は fiscal のまま判定していない。基礎項目を確かめられる一次資料が見つかれば決める。
- **残り 3**: 統合元の完了条件「S1-01 の 9 slug で定義シートの期間の型が本文と一致する」は、1 slug (real-disposable-income-reversal) でしか確かめていない。残りの 8 slug を確かめる。
- **追補 (2026-11-25)**: `data/metrics/natural-increase-rate.ts` (SSDS A4401) の `source.displayName` が「人口動態統計」なのに、description と定義シートは「人口推計」で食い違い、ブログの図の出典欄にも人口動態統計と出る。SSDS の基礎データ A4401 の出典を e-Stat のメタ情報で確かめてから displayName を直す (description の「当たり」の印は変えない)。
- **完了条件**: undetermined がさらに減り (上限の定数も同じ数に下げる)、`npm run estat:ssds-year-format:check` と `node --test .claude/scripts/lib/__tests__/ssds-year-format.test.mjs` が通り、S1-01 の 9 slug すべてで定義シートの期間の型が本文と一致する。
- **進捗 (2026-11-24・815e3423d)**: 一次資料で表題の年の呼び方を確かめた 7 調査 (全国家計構造調査・全国消費実態調査・地方公共団体定員管理調査・市町村税課税状況等の調・地方選挙結果調ほか) を surveyNaming に足し、判定できない指標を 136 → 71 件にした。残り: 71 件と、S1-01 の残り 8 slug の定義シートの確認。
- **進捗 (2026-11-25・8163c4495)**: 固定資産の価格等の概要調書 (年度) と農業経営統計調査 (年) を一次資料で確かめ、判定できない指標を 71 → 60 件にした。`assessed-residential-land-area` は calendar → fiscal に変わった (ranking の年表記は R2 の再生成が要る。`data-refresh.yml` の対象かは未確認)。残り: 生命表 3 調査 (厚労省のページが Shift-JIS で読み取りが不確か)・農業センサス・一般廃棄物処理事業実態調査・消防白書・耕地及び作付面積統計、残り 2・3。

### [YEARFORMAT-REFLECT-01] 年表記を直した 410 指標を R2 と記事・AI 解説・書籍へ反映する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ]

- **背景**: 2026-10-21 に 410 指標の `yearFormat` を fiscal → calendar に直した (develop のコミット `06316dc21`・`a21c4586a`・`5e72aa59a`。)
- **次**: ① main へマージした後、変わった指標の `ranking-values` を作り直す (`gh workflow run sync-snapshots.yml --ref main -f only=ranking-values -f ranking_keys=<最大50件>` を分けて実行するか、月次の data-refresh を待つ)。数件を curl で読み、`yearName` が「年」で終わることを確かめる。② 公開済みのブログ・ランキングの AI 解説 (`app/ranking/<key>/ai-content.json`)・note・Kindle の本文で、これらの指標に「◯年度」と書いた箇所を洗い出し、出典の期間に合わせて直す (ブログは公開記事の差し替えになるのでまとめて 1 回)。
- **観測 (2026-11-14)**: 公開 R2 の values.json で、暦年の `annual-income-per-household`・`consumption-expenditure-multi-person-households-per-month`・`penal-code-offenses-recognized-per-1000`・`certified-childcare-center-count-per-100k-0-5` の yearName がまだ「YYYY年度」だった。
- **完了条件**: 410 指標の R2 の `yearName` が「年」で終わり、本文の「年度」表記の食い違いが 0 件か、直さない理由が記録されている。
- **統合 (2026-10-26 オーナー判断): `BLOG-FISCAL-YEAR-LABEL-REGEN-01`** 年度の指標なのに図の見出しが「YYYY年」になっている公開済み 193 記事を作り直す
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 5 行のうち 3 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[BLOG-FISCAL-YEAR-LABEL-REGEN-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次**: ② 296 件の data JSON と図を作り直し、ブログの公開経路 (contents/blog → CI → R2) で出す。
  - **完了条件**: 年度の指標を使う公開記事で、図の見出しが「YYYY年度」になっている (件数を再集計して 0 件)。
- **範囲の追加 (2026-11-14)**: `d8db2df63` で calendar に直した 12 指標も対象に足す。表示 (「◯年度」から「◯年」) は R2 の再生成後に変わる。これらを「◯年度」と書いているブログ・note・商品の本文があるかは調べていない。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 (作り直せる生成物)。理由: 公開 R2 に年度の表記が残る
- **R2 は済み (2026-11-30 確認)**: 4 コミットで直した 422 ファイルのうち、今も calendar で有効な 386 指標は公開 R2 の `app/ranking/<key>/values.json` の yearName に「年度」が 0 件。市区町村の 4 指標 (`app/municipalities/ranking/<key>/values.json`) も「年」。確認は 1 件ずつ curl して yearName を数えた。残りは ② の本文 (ブログ・AI 解説・note・Kindle) の「年度」表記の洗い出しと、統合した図の見出しの作り直し (193 記事)

### [THEME-DETAIL-CLIENT-PRELOAD-01] テーマ詳細が全テーマの client 部品を先読みしている (約 2,267KB) のを、route 別に分ける
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-11-14]
- **2026-11-30 の棚卸し**: 次の 1 段: route 別の先読み JS の計測

- **観測 (2026-11-14・ANALYZE 付きの本番ビルド)**: `/themes/[themeSlug]` が tsunami-exposure 108KB など全テーマの client 部品を先読みしている。 (参照: d610a337d)
- **次**: テーマごとの部品を dynamic import で分ける案の効果を route 別に数えてから着手する。
- **完了条件**: テーマ詳細の先読み JS が減り、前後の内訳が改善ログにある。増えた route が無い。
- **棚卸し (2026-11-24)**: 先に `ANALYZE=true` の本番ビルドで route ごとの先読み JS を測り、前後比較を `data/improvement/performance-improvement/` に残す。半日を超える見込み。

### [NOTE-HOWTO-SERIES-01] 操作手順の連載 (H シリーズ) の 1・2 本目を書いて公開する
タグ: [SNS・マーケ] [種類:制作] [実行:対話] [起票:2026-10-17] [領域:チャネル]

- **企画**: `docs/30_note記事企画/backlog/H-howto-maps-data.md` (8 本)。
- **済み (〜2026-10-28)**: H-02 (CSV 文字化け) は公開済み (https://note.com/stats47/n/nc884a0a01b71)。
- **#3 QGIS (`h-howto-qgis-choropleth`) 原稿完成・未公開 (台帳 status draft)**: 画面 10 枚と原稿を R2 に保存済み。**残り**: ① カバーを Codex imagegen で作る (`.claude/rules/note-image-assets.md` の制作 ID 経路) ② note-critic ③ 新規公開 (`publish-new-note.sh` は Mac の Chrome Profile 5 前提)。公開後は H シリーズの基準 (28 日で閲覧 190 以上) で有料の続き (港湾・人口増減・財政の地図) を作るか決める。
- **完了条件**: 2 本が公開され (済み)、28 日の閲覧・note 内の表示・stats47 への送客を記録した。0 件なら 0 件と書く。QGIS の記事は note-critic が PASS してから、公開をオーナーが判断する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: 原稿完成・残りは表紙と審査

### [ADSENSE-FORMAT-EXPERIMENT-01] 広告の形式を枠ごとに試す (固定 300×250 と、大きさに上限を付けたレスポンシブ・記事内・関連コンテンツ型)
タグ: [収益化] [種類:改善] [実行:対話] [起票:2026-11-11]
- **2026-11-30 の棚卸し**: 次の 1 段: 市区町村ページ末の 1 枠目

- **済み**: 10-31 に表示広告を固定 300×250 にした。 (参照: 5469a28b8)
- **オーナー決定**: 自動広告は今の設定を続ける (11-11)。アフィリエイトは戦略を練り直すまで止め、枠は消さずに AdSense のレスポンシブへ 1 つずつ替える (11-12)。ランキング専用の案件の例外を戻すときは commit 955444898 の版の `ranking-affiliate-policy.ts` から戻す。
- **観測 (2026-11-15・AdSense 管理画面「最適化案」を閲覧)**: 届いている最適化案は 1 件で、固定サイズの 5 ユニット (stats47-content-footer-rect・stats47-ranking-rail-top・stats47-ranking-table-side・stats47-themes-content・stats47-ranking-footer-rect) をレスポンシブのコードへ替える提案。
- **済み (2026-11-15・未コミット・未デプロイ)**: 最適化案の 1 枠目として、市区町村のページ末 (`CityPageFooter`・ユニット stats47-content-footer-rect) を固定 300×250 から本文の幅いっぱい (上限 580px。)
- **基準値 (before)**: W44 (10-25〜10-31・`data/adsense/history-units.csv`) の手動ユニット計は 223 円、1,000 PV あたり 19.0 円、表示 1,000 回あたり 19 円。11-04〜11-10 (AdSense のレポート画面・11-11 取得) は 247 円・20.2 円・16 円。ランキングの解説の後の記事内広告ユニットは W42〜W44 で表示 1,000 回あたり ¥29〜31・視認率 37〜42%・埋まった割合 90%。ランキング右レール末尾 `stats47-ranking-table-side` (300×600 化前) は W42〜W44 で ¥8〜10・視認率 32〜33%。
- **次 (実行順)**:
  1. 11-14 の `ADSENSE-PLACEMENT-01` のベースライン判定の後にデプロイする。
  2. デプロイ直後に本番で各枠の描画サイズと CLS を測り、台帳の `height` の仮の値 (ランキングの記事内広告 280px・インフィード 120px) を実測へ直す。ランキングの記事内広告が 600px を超えて伸びるか CLS が 0.1 を超えるなら、上限の幅を狭めるか元の 300×250 の横並びへ戻す。スマホのランキングの CLS 0.224 (11-11・1 回の測定) の原因は `ADSENSE-OVERLAY-AB-01` で見る。
  3. 同じ測定で、スマホ (390px) の広告密度 (本文の高さに対する広告の高さの合計) を自動広告・アンカー込みで測る。Better Ads Standards の上限 30% を超えるページは手置きを減らす (手置きだけで市区町村のランキング 10.3%、県 約 7%)。ブログの段を増やすかもこの実測で決める (11-12 オーナー合意)。ブログのスマホで 300px 固定の広告が箱から 12〜39px はみ出していた件が解消したかも確かめる。
  4. デプロイ日を境に 2 週、ユニット別の表示 1,000 回あたり収益・視認率・埋まった割合と、ページ種別の 1,000 PV あたり収益・CLS を前後で比べ、`data/improvement/adsense-improvement/improvement-log.md` に記録する。
  5. 台帳とコードの食い違いを直す: `adsense-body` の devices が desktop だけなのにスマホ枠に使っている、右レールの fallback の記述が standards と台帳で逆、`FooterAdSlot.tsx` などの古いコメント、320×100 が standards では canonical で台帳では undecided、`constants.ts` と事業戦略 3.1 の「自動広告はオフ」が実際の設定と食い違う。
- **停止条件・禁止**: `data-ad-format="auto"` と `data-full-width-responsive="true"` を上限なしで戻さない (10-31 の実測で最大 1200×600・右レールで 928×280)。複数の枠を同時に変えない。1 週対 1 週の比較で確定と書かない。
- **完了条件**: デプロイ後 2 週の前後比較がユニット別・ページ種別で `data/improvement/adsense-improvement/improvement-log.md` に残り、枠ごとの形式が決まる。
- **統合 (2026-11-24・旧 AFFILIATE-COMMON-PRODUCTS-01)**: 共通の案件の試験は 2026-11-12 のオーナー決定で打ち切り、残りの枠はここで AdSense へ替える。アフィリエイトの戦略の練り直しは受け皿のカードがまだ無い (次の月次計画で起票を判断する)。打ち切り時点の実測: A8 は 8〜10 月で 690 クリック・成約 0、楽天は 9〜11 月で 43 クリック・注文 0、サイトの PR のクリック率は直近 6 週で 0.04〜0.22%。
- **進捗 (2026-11-24・2d9fac9f0)**: 広告の枠のコメントを今の設定 (自動広告オン・ページ末は固定 300×250) に合わせた。残りの食い違い: `data/ads/placements.json` の adsense-body は desktop だけとあるが AdRow はスマホでも出す、320×100 の状態、`affiliate-ads-standards.md` のレールの代替の向き。どちらに合わせるかを決めて直す。
- **本番の確認 (2026-11-25)**: `5469a28b8`・`2d9fac9f0` は main に入っている。本番の HTML に広告の段の要素が出ている (ranking 6・areas 10・blog 4)。描画サイズ・CLS・前後 2 週の比較は未測定。

### [GSC-USER-ACTIONS-01] GSC の記録と Googlebot の集計に要る、オーナーだけの 2 つの作業
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [起票:2026-11-11] [期日:2026-12-12] [領域:サイト] [待ち:ログイン]

2026-11-11 のデプロイ後作業で、Claude には実行できず止まっているものが 2 つある。どちらも 11-14 (土) の週次取得より前に済ませたい。

- **① Google へのログイン**: 済み (2026-11-21 の Mac の取得で gsc が pass し、`data/gsc/coverage-submitted-history.csv` に 2026-W47 の `captured` の行が入った。`8512b1f34`)。
- **② Cloudflare トークンの権限**: CI の API トークン「stats47」に、ゾーン 4caf2866… の Analytics 読み取り (`zone.analytics.read`) を足す。足すまで日次 snapshot の `googlebot` は「取得不能」になる (11-11 の run 42958312727 で確認)。Cloudflare の API トークン画面で権限を足し、翌日の `data/cloudflare/snapshots/<日付>.json` の `googlebot.status` が `unavailable` でなくなることを確かめる。
- **停止条件・禁止**: 認証情報を Claude に渡さない。権限付与は Claude が代行しない。
- **完了条件**: ① は 11-14 の取得で `coverage-submitted-history.csv` に `captured` の行が入る。② は翌日の snapshot で `googlebot` の件数が入る。
- **期日の引き直し (2026-11-24)**: ① は済み。② の Cloudflare トークンの権限はオーナー作業で未着手 (2026-11-24 確認)。週次レビューの承認待ちの一覧に載せる
- **期日の引き直し (2026-12-06)**: ② の Cloudflare トークンの権限はオーナー作業で未着手。12-12 の週次レビューの承認待ちの一覧に載せる
- **① の再発 (2026-12-12)**: 12-12 朝の Mac の取得で gsc が再び `auth_required` (`data/authenticated/latest.json`、a8 も同じ)。`measurement:status --preflight` は gsc を usable と出すが、Google 側でセッションが切れている。オーナーが `node packages/ops/src/measurement/refresh-session.mjs gsc --wait-human` で入り直し、`node .claude/scripts/measurement/collect-local.mjs --main-root <作業フォルダ> gsc` で取り直す。入り直すまで GSC の除外理由の内訳と是正キュー (`build-coverage-queue.mjs` は入力が 1 週より古いと止まる。12-12 時点で W47 のまま 3 週古い) が更新されない
- **② の再観測 (2026-12-12・W49 週次レビュー)**: `data/cloudflare/snapshots/2026-12-10.json` の googlebot が `unavailable` のまま。トークンに zone analytics の読み取り権限が無い状態が続いている。

### [GSC-CRAWL-WASTE-01] Google のクロールがページ本体以外に使われている分を確かめて止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-11] [領域:サイト] [待ち:ログイン]

- **済み**: 「その他のファイル形式」の正体を Server Action の POST と確定し、テーマの POST を初回描画で渡す形にし (PR #1249)、Geo の分析ページを GET (`/api/geo/analysis/`・robots で Allow) に替え、`storage.stats47.jp/robots.txt` を置いた (PR #1250・run 42958691869)。
- **基準値 (デプロイ前)**: Cloudflare GraphQL で UA に Googlebot を含む 2026-11-10T00:41Z〜11-11T00:41Z の 24 時間の POST は 285 件で、比べるのは県×テーマ 254 件とテーマ 8 件の計 262 件 (Geo の 23 件は除く)。GSC のクロール統計 (直近 90 日・11-09 更新) は 34 万リクエスト中 HTML 36%・その他のファイル形式 30%・平均応答 1,500ms。
- **次 (この順)**:
  1. (期限 2026-11-18) デプロイ後 24 時間の Googlebot の POST を同じクエリで数え、262 件と比べる。再現: ダッシュボードにログインしたブラウザで `/api/v4/graphql` に `userAgent_like: "%Googlebot%"`・dimensions `clientRequestHTTPMethodName, clientRequestPath` を投げる (CI なら `.claude/scripts/cloudflare/fetch-usage.mjs` の `gql` と同じ形)。CI のトークンに Zone の Analytics 読み取りを足すのはオーナー (`[実行:ユーザー]`)。足すまでは手元のトークンで数える。
  2. (期限 2026-11-18) `/ranking/abandoned-cultivated-land-area` で KML・GeoJSON ボタンを押し、ファイルが保存されるかを確かめる。
  3. (期限 2026-11-18) storage の robots.txt の反映後も OGP 画像・ブログの図が 200 のままで、市区町村ランキングの Dataset (contentUrl の values.json) がリッチリザルトテストで読めるかを確かめる。Allow が効かなければ robots.txt を直し `publish-storage-robots.yml` を流し直す。
  4. 反映から 4 週後に、GSC のクロール統計「その他のファイル形式」の例に反映日以後の県×テーマ・テーマの URL が出なくなったかを読み、効果観測 (送信済み「検出 - 未登録」1,134 件・HTML 比率) を `improvements.md` の別 ID へ引き渡す。
  5. ダウンロード API を Disallow に戻すかを、`GSC-ROBOTS-INDEXED-01` の 23 件が 0 になった後に決める。
  6. キャッシュに無いときの応答 (TTFB 2.4〜3.1 秒) と HTML の大きさ (0.5〜1.0MB) を減らす案を、テンプレート別の実測から 1 つ選ぶ。Tiered Cache が Workers の cache で効くかは公式文書で確かめる (設定の変更はオーナーの承認後)。共通のサイドバーとヘッダー (約 116.5KB) と HTML 900KB 超のページは、やるなら `ui-consistency-reviewer` に案を出させる。 **追補 (2026-12-05)**: PSI の実ユーザーの 28 日 (`/ranking/total-population`・スマホ) も TTFB 2.5 秒・FCP 3 秒で、lab の TTFB 10ms (キャッシュに当たった回) との差が大きい。
- **見送り**: `GeoLayerExplorer` で県を切り替えたときの `fetchGeoLayerAction` の POST は、利用者の操作時だけなので変えない。
- **根拠の扱い**: Google「大規模サイトのクロール予算管理」(developers.google.com/search/docs/crawling-indexing/large-site-managing-crawl-budget) は着手時に読み直してアクセス日を書く。
- **停止条件・禁止**: 画像のクロールを止めない。Dataset 構造化データの検証を壊さない。R2・本番への反映は別途指示で行う。
- **未登録の総数が増えた内訳 (2026-12-10・記録 `data/gsc/coverage-totals-history.csv` と W47 の書き出し)**: 未登録は 23,283 (10-01) から 33,180 (11-16) に増えた。10-31 から 11-21 の増減は、代替ページ +3,462・クロール済み未登録 +2,212・noindex +2,189・リダイレクト +2,121・robots ブロック -1,241・404 -919。クロール済み未登録は例 1,000 件中 957 件がランキングのダウンロード URL (クロール日は全て 11 月) で、10-16 に robots.txt の対象外にして `X-Robots-Tag: noindex` を返す形にした結果である (本番で 50 件を取得し全件 200・noindex)。送信済みの未登録は 1,448 (11-21) から 1,249 (12-02) に減っている。11-25 にランキングの転送を 118 件足したので、次の記録ではリダイレクトがもう一度増える。**[仮説]** 代替ページの増加は `?norm=` 付きのランキング URL (robots.txt で Allow・canonical は元の URL。1 件だけ確認) による。**検証**: 12-12 の取得の後、GSC「代替ページ」の例の URL を書き出して型ごとに数える。**期日**: 2026-12-19。`?norm=` が過半なら仮説を支持し、robots.txt の `Allow: /ranking/*?norm=*` を外すかをこのカードで決める。過半でなければ例の型から原因を調べ直す。
- **未登録の診断 (2026-12-12)**: 本番のサイトマップ 13,782 件を実測し (市区町村・Geo・タグは全件、他は 60 件ずつ)、どの型も 200・index・自分への canonical で、サイトマップとページの食い違いは無かった。12-10 の URL 検査 500 件では、未登録の大半がランキングの「検出 - 未登録」144 件と「Google が知らない」48 件で、48 件はすべてサイトマップとカテゴリのページのリンクに載っている。GSC API の sitemaps.list は 12-11 に読み込み済みで送信 9,552 件 (実物 13,782 件)。同日、地図の描画データ `/api/geo/history/`・`/api/mf-topo/` を robots.txt で許可した (インフラの変遷と人口移動の地図を Google の描画に出すため)。**[仮説]** ランキングの表がサーバーの HTML に 10 行しか出さない (`RankingDataTable` の `maxRows={10}`、本番の非スクリプト部分に県名 24/47) ことが、ランキングのページの巡回の優先度を下げている。ランキングのページは変えない決定 (2026-12) なので、変えるかはオーナーが決める。**検証**: 次の週次の URL 検査で、ランキングの「検出 - 未登録」の割合 (12-10: 144/203) を読む。**期日** 2026-12-26。割合が下がらなければ、表の全行を HTML に出す案をオーナーに出す。
- **12-12 の対応 (同日)**: オーナーの決定で、ランキングの表を 47 県とも HTML に描く変更を入れた (`5afa71c01`。見た目は同じ高さの枠の中でスクロール。localhost でスクリプトを除いた表の HTML に県名 47/47)。ブログのサイトマップの更新日を書き直した日に変えた (`7aca101c1`。974 本中 363 本で公開日より新しい)。本番のランキング 7,934 件 (市区町村を含む) を実測し、表の行が 0 のページは 0 件 (行が 10 未満は昆布・ほたての漁獲量の 2 件で、獲れる県が少ないだけ)。**残り**: (a) この 2 件と地図の robots.txt の本番反映 (develop の push と main へのリリースにオーナーの許可が要る)。(b) 反映から 4 週後 (**期日 2027-01-09**) の URL 検査で、ランキングの「検出 - 未登録」の割合 (12-10: 144/203) を読み、効果の観測は improvement-triage に渡す。下がらなければ仮説を棄却し、ランキングへの内部リンクの案へ移る。(c) 週次計測 `fetch-metrics-weekly.yml` の 12-12 (土 01:00 JST) の定期実行が起動していない (GitHub の run 一覧に 12-11 15:00 UTC 以降の実行が無い)。手動起動にはオーナーの許可が要る。(d) ランキングの lastmod は観測値の更新日だけで、解説 (AI コンテンツ) の更新を反映しない。反映するかは未判断
- **完了条件**: 止めると決めたものが robots / 実装に入り、11-18 期限の 3 点の確認を記録し、効果観測が `improvements.md` の別 ID へ引き渡されている。

### [R2-VALUES-REUPLOAD-01] ランキングの values.json が生成のたびに全件送り直されるのを止める
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-11] [領域:データ]

- **観測 (2026-11-15・sync-snapshots run 43671404197・オーナー承認)**: `[values] 時刻を引き継いだ=2728 中身が変わった・初回=0`、`[normalized] 時刻を引き継いだ=1823`。 (参照: run 43671486374)
- **次**: ①送った 2,703 件が何か (前回の run が失敗して R2 が旧い時刻のままだった values.json か) を、もう 1 回の sync-snapshots のログで確かめる。2 回目でも同程度なら差分の出どころを 1 件の diff で特定する。②Correlation Refresh が values.json を毎回送り直しているかを run のログと `curl -sI` の Last-Modified で確かめ、送っているなら同じ引き継ぎを入れる。
- **済み (2026-11-14・3b10a0410)**: `generate-ranking-values.ts` は前回配信した values.json を読み、中身が同じなら `generatedAt` を引き継いで同じバイト列にする。
- **残り**: この変更を main へ反映した後、sync-snapshots (全 task) を連続 2 回実行する。1 回目は values.json の `generatedAt` が前回配信と同じ値に固定されるが、R2 側は旧い時刻のままなので values.json の全件が再送される。2 回目のログで `[values] 時刻を引き継いだ=` の件数、`R2 と中身が同じ（送らない）:` と `送信する:` の件数を読み、`curl -sI https://storage.stats47.jp/app/ranking/<key>/values.json` の Last-Modified を 2 回目の前後で比べる。
- **止まっている理由**: sync-snapshots の本番実行は R2 への書き込みなので、オーナーの承認が要る。develop から main への反映もオーナーの指示が要る。
- **完了条件**: 2 回目の run で `送信する:` の件数が全件 (約 14,300 件) でなく、観測値が変わらなかった指標の values.json の Last-Modified が 1 回目の run の時刻から動かない。確認できたら `.claude/skills/db/sync-snapshots/SKILL.md` の push 時間の実測値を新しい値へ書き換える。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 (作り直せる生成物)。理由: 変更は main に入っている
- **原因を特定 (2026-11-30・sync-snapshots を連続 2 回: run 46369355018・46375768802)**: values.json は送り直していない。2 回とも `[values] 時刻を引き継いだ=2757`、公開 R2 の values.json の Last-Modified は 11-15 のまま (キャッシュを避けた HEAD で確認)。2 回とも約 2,700 件を送っていたのは相関の `app/correlation/by-ranking-key-v2/<key>.json` (約 2,548 件) だった。fingerprint `56fd15b9775a` と出力の hash は 2 回で同じなのに、run.sh の correlation task が `--skip-if-unchanged` を付けずに呼ぶため、毎回作り直して `generatedAt` だけが変わる。08:14 に書き直されたことを HEAD で確認した。**修正 (develop・未反映)**: run.sh の correlation に `--skip-if-unchanged` を付けた (correlation-refresh.yml と同じ判定)。**残り**: main へ反映した後に sync-snapshots を 1 回流し、ログに `⏭️ correlation: 変更なし` が出て、`送信する:` が数十件以下になることを確かめる。確かめたら SKILL.md の push 時間の実測を書き換えて閉じる

### [DEPS-CSS-WHAT-01] cheerio が使う css-what 6.2.2 の advisory 3 件で Security Scan が赤
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [検証:npm audit --omit=dev --audit-level=low] [起票:2026-12-10] [領域:管理]

- **観測 (2026-12-10)**: PR #1337 の Security Scan の `npm audit --omit=dev --audit-level=low` が css-what (moderate) で失敗した。12-09 の PR では出ていないので、advisory の公開はその後。必須チェックではないのでマージは止めない。
- **再現**: `npm audit --omit=dev --audit-level=low` / `npm ls css-what --omit=dev` (packages/ops → cheerio 1.2.0 → cheerio-select 2.1.0 → css-what 6.2.2)
- **中身**: GHSA-4x64-245j-54h (区切り文字の再出力)・GHSA-2xp8-p559-r942 と GHSA-9j36-46c5-8qff (深い入れ子でスタック溢れ)。cheerio に渡すのは自分たちが取得したページだけ。
- **次**: 修正版の css-what が出ているかを確かめ、出ていれば package.json の overrides で上げて packages/ops の cheerio を使うテストを回す。無ければ上流を待つ (runtime 依存なので例外には載せられない)。
- **完了条件**: Security Scan が develop→main の PR で緑。
- **済み (2026-12-10)**: package.json の overrides で css-what を 8.1.0 に上げた。`npm audit --omit=dev --audit-level=low` は 0 件、cheerio を使う note と page-quality のテスト (計 142 件) と契約の検査 28 段が通る。次のリリースの PR で Security Scan が緑なら消してよい。

### [DEPS-UNZIPPER-ZIPSLIP-01] exceljs が固定する unzipper 0.10.14 の Zip Slip (GHSA-2756-j7rr-9464) で Security Scan が赤
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-08] [領域:管理]

- **観測 (2026-12-08)**: PR #1332 の Security Scan が `check-dependency-audit.mjs` の high 2 件 (exceljs・unzipper) で失敗した (run 47996179120)。advisory の公開は 2026-12-07T22:12Z で、それ以前の PR では出ていない。必須チェックではないのでマージは止めない。
- **再現**: `node .claude/scripts/lib/check-dependency-audit.mjs` / `npm ls exceljs unzipper`
- **中身**: unzipper <= 0.12.3 が対象で 0.12.4 で修正。直接の依存 (packages/gis・packages/ops) は 0.12.5 で対象外。exceljs 4.4.0 (最新) が unzipper 0.10.14 を固定していて、これだけが残る。exceljs は product-factory の xlsx 生成と ops の KDP レポート・家計分類の読み込みで使う (読み込みは自分たちが取得したファイルだけ)。
- **選択肢**: (a) package.json の overrides で exceljs の unzipper を 0.12.5 に上げ、xlsx の読み書きのテスト (product-factory・ops の measurement) を回す (b) exceljs の上流の修正を待ち、その間は runtime 依存なので例外に載せられない (Security Scan は赤のまま)。
- **完了条件**: Security Scan が develop→main の PR で緑。
- **済み (2026-12-10 確認)**: overrides の `exceljs.unzipper: 0.12.5` が入っていて `npm ls unzipper` は全て 0.12.5、`check-dependency-audit.mjs` は high 0 件。12-09 の PR の Security Scan は緑だった。消してよい。

### [DEPS-PICOMATCH-REDOS-01] picomatch の ReDoS (GHSA-fc5q-39xc-vjpf) で Security Scan が全 PR で赤になっている
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-11-18] [領域:管理]

- **観測 (2026-11-18)**: PR #1284 の Security Scan が `check-dependency-audit.mjs` の high で失敗した (run 44205673797)。
- **再現**: `node .claude/scripts/lib/check-dependency-audit.mjs` / `npm audit --json`
- **選択肢**: (a) `.claude/config/dependency-audit-exceptions.json` に dev 依存の例外として理由と期限 (例 2026-12-18) 付きで載せる (2026-10-10 のオーナー判断の仕組み。Claude が足そうとしたら自動の安全判定が止めたので、オーナーの判断で入れる) (b) picomatch の修正版を待つ (その間 Security Scan は赤)。
- **済み (2026-11-18・オーナー判断)**: picomatch (GHSA-fc5q-39xc-vjpf) を `dependency-audit-exceptions.json` に dev 依存の例外として期限 2026-12-18 で載せた。
- **残り (例外では通らない・修正版あり)**: 同じ依存の行に混ざる 2 件で、ゲートは「元の advisory がすべて例外のときだけ通す」ので picomatch の例外だけでは緑にならない。① @vitest/mocker の GHSA-qxg6-89mg-rqv8・GHSA-xp26-3454-mjgp は vitest 4.1.12 で修正 (全ワークスペースの指定は `^4.1.11` で範囲内)。`npm update vitest ... --workspaces` は package.json の overrides の `$vite` を解決できず失敗し、ルートの `npm update` では lock が 4.1.11 のまま動かなかった (2026-11-18)。各ワークスペースで `npm install -D vitest@4.1.12` 等を当てて lock を更新し、vitest 全件を回す。② minimatch の GHSA-g3hv-75wg-m249 は 11.0.1 で修正だが、@ts-morph/common・@typescript-eslint/typescript-estree・shadcn が 9・10 系を指定していてメジャー版を上げないと直らない。上流の対応を確かめ、無ければ例外に足すかをオーナーに判断してもらう。
- **完了条件**: Security Scan が develop→main の PR で緑。例外は期限の日に上流の修正版を確かめる。
- **2026-11-30 オーナー判断 (判断表)**: vitest を各 workspace で更新。理由: vitest 4.1.12 で修正・^4.1.11 の範囲内。picomatch 例外は期限 12-18

### [DEPS-RENOVATE-01] Renovate GitHub App をインストールし、最初の月曜の翌日に PR が出ることを確かめる
タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:gh pr list --state all --search "author:app/renovate"] [起票:2026-10-13] [待ち:承認]

- **背景**: improvements.md の期限 (2026-10-12) を超過し、改善台帳の上限 10 件を塞いでいたため、オーナー指示で 2026-10-13 に active から外した。効果は未確定 (effect ラベルなし)。
- **実測**: renovate.json はあるが未稼働。
- **次 (オーナー)**: GitHub App のインストール。DEPS-MAJOR-SECURITY-01 は Dependabot security alerts で解消済みなので緊急度は低い。
- **観測 (2026-12-05)**: Dependabot の警告 #259 (`glob`・深刻度 中) は、警告が既定のブランチ main の `package-lock.json` (glob 13.0.6) を見るので開いたまま。develop は `a75570232` で 14.0.7 に上げ済みで、次の本番反映で閉じる見込み。閉じなければ `gh api repos/uruhayato373/stats47/dependabot/alerts/259` で状態を確かめる。
- **完了条件**: インストール後の最初の月曜 (renovate.json の schedule は月曜 6 時前) の翌日に、上の検証コマンドで 1 件以上。無ければオーナーへ再依頼する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 外部設定(GitHub App)。理由: renovate.json あり・緊急度は低い

### [R2-STORAGE-01] doboku-note-archive (8.98GB) の保持方針を決め、R2 容量の無料枠 (10GB) 超過に対処する
タグ: [インフラ・計測] [種類:意思決定] [実行:ユーザー] [起票:2026-10-13] [待ち:承認]

- **背景**: improvements.md の期限 (2026-10-12) を超過し、上限 10 件を塞いでいたため、オーナー指示で 2026-10-13 に active から外した。効果は未確定 (effect ラベルなし)。保持方針が決まるまで想定効果値を置けない。
- **実測**: `data/cloudflare/history.csv` の r2_storage_gb は 09-07 23.007 → 09-26 33.368 → 10-02 33.338 → 10-09 33.635 GB (直近 2 週は +0.27GB)。再現: `awk -F, '$1>="2026-09-26"{print $1,$13}' data/cloudflare/history.csv`。
- **次 (オーナー)**: doboku-note-archive の保持方針 (許容か削減か) を決める。
- **完了条件**: 削減なら削除量を根拠に `[target: -N GB]` と `[kpi: operating-cost]` 付きの別行で improvements.md に起票する。許容なら理由と見直し期日を cloudflare-cost-improvement の詳細ログに書く。
- **決定 (2026-10-26 オーナー)**: 削減する。次: `r2-maintenance.yml` の `mode: du` (dry-run) で doboku-note-archive の内訳を取り、削減範囲の案と削減量を出してオーナーが範囲を承認する。承認後に `[target: -N GB]` 付きの行を improvements.md へ起票する (このカードはそのとき削除)。
- **2026-11-30 の確認**: 前提の容量が古い。11-28 の `data/cloudflare/history.csv` は合計 100.7GB (stats47 バケット 81.68GB・doboku-note-archive 9.11GB)。archive を消しても無料枠 10GB は超えたまま。r2-maintenance の最終実行は 11-16 で archive の内訳は無い
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 削減の前に archive の内訳 (du) を取る。無料枠 10GB 超えは archive だけでは解消しない (stats47 は 81.68GB) / R2 正本
- **2026-11-30 の是正 (オーナー承認)**: `r2-maintenance.yml` の du (run 46353277734) で、stats47 バケット約 79GB のうち古いビルドの ISR キャッシュ (`incremental-cache/<ビルド ID>/`) が 7 世代・48.37GB と分かった。isr-generations で新しい 3 世代を残し、古い 4 世代 (11-25〜11-26・22,459 件・23.68GB) を削除した (run 46355312827)。削除の後に本番のトップ・ランキング・ブログが 200。残り: ① 世代の削除を定期にするか (今は手で起動) ② gis/mlit-ksj/ の 13.35GB ③ doboku-note-archive 9.11GB。無料枠 10GB はこれだけでは下回らない

### [REFERENCE-EXPANSION-BLOG-01] 教材の分析企画のうちブログが展開先の 215 件を、記事にする・結ぶ・見送るに振り分ける
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:npm run reference:expansion -- status --channel blog] [起票:2026-10-13] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: `reference:expansion -- pending --channel blog` の仕分け

- **事実 (2026-10-13)**: 採択済みでブログを展開先に含む企画が 215 件、記録は 0 件。
- **担当**: blog-seo-strategist。`/plan-article-queue` の Step 0 で未着手を読み、topic-queue の候補に入れるか、公開中の記事 (`blog:<slug>`) と結ぶか、見送るかを決める。
  記事の制作は article-writer、公開前は blog-critic の PASS が要る (`blog-quality-standards.md`)。
  `REFERENCE-CONTENT-DRAFTS-01` の下書き 4 本は、公開した時点で該当企画を done で記録する。
- **入口**: `npm run reference:expansion -- pending --channel <展開先>` で未着手と結ぶ候補を出し、`record` で記録する (済みは公開中のページ ID だけ、見送りは理由が必須)。規約は `reference-source-standards.md`「分析企画の展開」。
- **停止条件**: 一次資料・R2 観測値で年度・単位・母集団を再検証できない企画は公開しない。書籍の本文・数値・図を使わない。
  指標が重なるだけの公開物を、問いを読まずに済みとして結ばない。
- **完了条件**: `reference:expansion -- status --channel blog` の未着手が 0。
- **統合 (2026-10-26 オーナー判断): `REFERENCE-CONTENT-DRAFTS-01`** 参考文献由来のテーマ企画と横断ブログ下書きを制作する
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 11 行のうち 8 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[REFERENCE-CONTENT-DRAFTS-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次**: blocked 3件はactiveな公開metricが出た時点で再判定する。ブログは各指標の年度・母集団を揃え、相関snapshot、チャート、本文、独立criticの順で品質ゲートへ進める。
  - **停止条件**: inactive metric、年度・母集団の不一致、相関snapshot不在、一次資料未確認、権利保留のいずれかがあれば公開へ進めない。
  - **完了条件**: blocked 3件はmetric公開可否が確定する。ブログ4本は一次資料・R2接地、SVG、quality gate、critic PASSを満たしてから`published:true`へ移す。
- **headless 執筆への接続案 (2026-10-28)**: 企画の「問い」を topic-queue の lane として流し、`write-blog-headless.ts` の prompt に渡せば、型B の機械的な指標の組 (`BLOG-TOPIC-PAIR-PER-CAPITA-01`) より題材の質を上げられる。内訳は kakei-marketing 74・capital-city-guide 47 (県ごとの名物を統計で確かめる 47 本)・prefecture-ranking-consumption 42・prefecture-deviation 24 ほか。
- **進捗 (2026-11-25・dece35bc1)**: `average-income-ranking` の 3 企画を記録した (a06 は `real-disposable-income-reversal` に結び、a05・a55 は理由つきで見送り)。残り: ほかの教材の未着手。

### [NOTE-LEDGER-FOLLOWUP-01] note 記事台帳への移行の後片付けと、private R2 を含む照合の定期実行
タグ: [エージェント・SSOT] [種類:改善] [実行:別環境] [検証:npm run note:article -- verify --deep] [起票:2026-10-13] [領域:チャネル]

- **済み (2026-11-14・11128deff)**: 週次台本 `note-circulation.sh` に `run ledger-r2-verify npm run --silent note:article -- verify` を足した (`--deep` と `--record` は付けない)。
- **残り**: (1) 次の土曜の `npm run weekly:audits` で ledger-r2-verify が Mac の S3 認証で実際に通ることを確かめる。(2) どのマニフェストにも載らない `note/` 配下の R2 オブジェクトを数える。既知は公開 R2 の `note/a-maximum-temperature/` (7 件) と、有料記事の公開 R2 に残る旧 `public.json` (75 件・読み手なし) である。削除するなら `r2-storage-design.md` の手順 (`r2-maintenance.yml` の allowlist) に従い、旧 `manifest.json` は `NOTE-PROVENANCE-BACKFILL-MANIFEST-01` が済むまで消さない。(3) Mac で `npm run note:article -- verify --deep` を 2 回続けて合格させたら `.local/note-migration-backup-20261013.tar.gz` を削除する。(4) `backfill-note-data-provenance.mjs` が書く source (`r2:app/ranking/<key>/values.json`) と `image-assets-audit.mjs` の `validateRankingProvenance` が要求する `app/stats/<key>/values.json` を、どちらに揃えるか決めて直す (backfill した a- 記事の保存のたびに RANKING_PROVENANCE_INVALID の警告が出ている)。(5) `data/note/cover-records/` は約 1,560 記事で 1MB に届く見込みなので、分割か保持方針を決める。
- **追補 (2026-11-14・`5b254f9a8`)**: 旧雛形 2 本 (A-laborwage-paid-leave-utilization-prefecture・A-laborwage-wages-by-industry-prefecture) を台帳から外したので、R2 の `note/stats47-note/` の 2 つの置き場 (各 5 ファイル・約 100KB、原稿に実データ未記入の差し込み枠が 10 箇所) が台帳から辿れなくなった。R2 で実在を確かめて消す (R2 の書き込みなのでオーナーの承認後)。
- **完了条件**: 週次の weekly:audits で ledger-r2-verify が合格として記録され、R2 の取り残しの件数と扱いが決まり、verify --deep の 2 回合格の後に控えが消えていて、provenance の source の食い違いが解消している。

### [UI-FOLLOWUP-02] 画面と図に残る表示の不具合 (第 4 波の実行で見つけた分)
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-11-14]

- **済み (2026-11-14・22076b73a)**: Items 1, 2, 3 and 6 are fixed with tests. These are the admin table cell nowrap and the freshness badge's Japan-time date, the Geo check values (populations as whole people, and 対象外 with the reason as a note), the 44px link height on touch devices, and the ranking map's decimal places now matching the table.
- **済み (2026-12-06・本番で確認)**: Item 4 (全国の合計特殊出生率の系列を R2 に足し、`/themes/aging-society` の章に 1.20 のタイル)・Item 5 (単位なしにして県データブックを作り直し、`/areas/13000/population-dynamics` のカードから「人」が消え、図が左右 2 本の軸)・Item 7 (CLS はチャート起因なし。performance の improvement-log `UI-FOLLOWUP-02-CLS`)。どれも 375px と 1280px で確かめた
- **完了条件 (残り)**: 下の追補・追加 (地図の章の注記・`SourcesSheet` の文言・本番での axe の再確認・`/geo/layers` の線の 2 重・スモークテストの不安定・管理画面のハイドレーションの不一致) をそれぞれ直すか、不要と判断して消す
- **追補 (2026-11-22・THEME-DASHBOARD-TEXT-TRIM-01 を閉じたときの残り)**: テーマの埋め込み章の説明は出典の Sheet へ寄せ終えた (24 章)。地図が主役で形の違う `apps/web/src/features/geo-analysis/components/` の土砂災害・公共施設・駅アクセスの章に、注記の段落と箇条書きが図の周りに残る。同じ形 (`ChartFooter placement="header"`) に寄せられるかを確かめる。
- **追補 (2026-11-24・UI-FIX-SURVEY-POLICE-20261121 の処理から)**: 出典の Sheet を開くボタン (`SourcesSheet`) は、読むときの注意があると右上の点だけで示し、見える文言は「出典・指標の定義」のまま。週次の UI 確認が点を「意図の分からない黒い丸」と再び指摘する恐れがある。文言に「・読むときの注意」を足すかは見た目の判断 (今回は by-design で記録した)。
- **追加 (2026-11-24・本番の /ranking/total-population で広告を止めて axe を実測)**: 自前の要素の違反が 2 つある。文字色 `text-amber-600` の「1位」の color-contrast と、推移の svg の nested-interactive。
- **進捗 (2026-11-24・57dea1359)**: ランキングの「1位」の文字色 (color-contrast) と推移の図の役割 (nested-interactive) を直した。残り: 4・5 は R2 への書き込みと合計特殊出生率の単位の変更、7 は PSI の計測が要る。本番での axe の再確認と見た目の確認は反映後。
- **追加 (2026-11-25・線の 2 重の全ページ計測から)**: `/geo/layers` の本文は、検索欄 (データ名・分野の選択) と件数とカードの格子を 1 つの段に直に持ち、入力欄の左の線が外枠の線と、選択の右の線が右レールの線と 1px で並ぶ (dev・1440px で実測)。検索欄と件数をカードと別のセル (余白 16px) に分ける。ブログ詳細のタグの丸いピルの下端が区切り線に 1px で接する箇所も同じ計測で 1 件出た (`/blog/sme-business-sentiment-regional-gap`・y=1954)。
- **追加 (2026-11-26・本番デプロイ 45817142016 の後のスモークテスト run 45820304500)**: `/themes/education-culture` の selection-controls が 1 回落ちて再実行で通った (不安定)。続けて落ちるなら原因を調べる。`/geo` のレールと `/areas` の失敗は、どちらも 11-20 の意図した変更にテストが追従していなかったので、2026-11-27 にテストを直した。
- **追補 (2026-12-03・管理画面)**: `npm run test:e2e -w apps/admin` の全体の実行で、1 回に 1 件ほど React のハイドレーションの不一致が WebServer のログに出る (テストは通る。2 回の実行の両方で出て、変更前から出ていた)。差分は上部バー `SiteHeader` のパンくずで、サーバーは 1 項目、ブラウザは `/domains/plan` へのリンクを先頭にした 2 項目を描いている (`navTrail` がサーバーとブラウザで違う現在地を返している)。`/plan/no-such-page` と変えた 6 画面では再現しなかった。どのテストの画面かを `PWDEBUG` か `DEBUG=pw:browser` でログに URL を出して特定し、`navTrail` に渡す pathname / searchParams の食い違いを直す。完了条件: e2e の全体の実行で Hydration の行が 0。
- **観測 (2026-12-12・W49 週次監査 internal-links)**: 記事本文の壊れリンクは 0 だが、ページ側の生成リンクが 4/6665 件壊れている (`.local/weekly-audits/2026-12-12/internal-links.log`)。参照元の route から生成元 (タグ・県ページ・テーマの台帳) を直す。

### [BLOG-FIGURE-FOLLOWUP-01] ブログの図の型に残る不具合 (第 3 波の実行で見つけた分)
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [起票:2026-11-14]

- **済み (2026-11-14・a7fe5fa1a)**: 1〜4 を型の側で直し、それぞれに直す前に落ちて直した後に通るテストを足した。
- **残り (確認)**: 4 を「系列を減らす・図を分ける」でなく型の 2 段で直した。公開 R2 の household-spending-seasons-and-tax-hike-swings の 3 枚は、この型で 48 本すべてに値が付くことを画像で確かめた。1〜6 月と 7〜12 月が上下に分かれる見た目でよいかをオーナーが確かめる。よくなければ、記事のデータを 2 系列ずつの図に分ける作業をこのカードに足す。
- **残り (判断)**: 5 のタイトルの NG パターン (`quality-gate.mjs` の「N位」で終わる題) を、引用符なしの題へ広げるかを決める。2026-11-14 の記事台帳 889 本のうち、広げると止まる題は公開中の 3 本である (cereals-group-consumption-expenditure-prefecture-gap「穀類への支出、愛知県が1位で鳥取県が47位」、campsite-public-vs-road-expressway-length「キャンプ場と高速道路、北海道が両方1位」、swimming-pool-public-vs-total-general-project-investment「公共プール数と投資額、北海道が両方1位」)。3 本とも公開 R2 の article.md の title は引用符なしである。選択肢は 3 つある。(a) パターンを広げ、同じ変更で 3 本の title を書き直して再公開する。(b) パターンを広げるが、公開済みの記事は blocker でなく warning に留める。(c) 広げない。推奨は (a) である。引用符の有無は題の中身と関係がなく、同じ題が書き方だけで通ったり止まったりする状態は検査の意図 (事実の羅列だけの題を止める) とずれている。3 本とも検索向けの seoTitle を別に持つので、title の書き直しは見出しとカードの文言だけに効く。(a) は公開中の記事の題の変更と R2 への再公開を含むので、オーナーの承認が要る。
- **完了条件**: 5 の判断の結果が `quality-gate.mjs` と `quality-gate.title-ng.test.mjs` に入っているか、広げない理由がこのカードに書かれている。4 の 2 段の見た目の確認が済んでいる。公開中の図の描き直しは `BLOG-FIGURE-REDRAW-REGRESSION-01` で行う。
- **オーナー決定 (2026-11-24)**: 推奨どおり 5 は (a) パターンを広げ、同じ変更で 3 本の title を書き直して再公開する を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: quality-gate.mjs のパターン拡張とテストを書く。3 本の title 書き直しと R2 への再公開の実行はオーナーの承認の後
- **進捗 (2026-11-24・7452cdacf)**: 5 の判断 (題の「N位」の検査を引用符なしにも掛ける) を quality-gate.mjs とテストに入れた。記事台帳 898 本で新たに止まる題は公開中の 3 本だけ。残りは 3 本の題の書き直しと再公開 (承認待ち) と、4 の 2 段表示の見た目の確認。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開・R2 正本。理由: 11-24 オーナー決定「(a)」
- **2026-11-30 (題の書き直しの途中で発見)**: swimming-pool-public-vs-total-general-project-investment は本文が事実と違う。一般事業総投資額の 1 位は東京都 (1,938,965,474 千円) で北海道は 2 位 (1,634,346,338 千円)。題と本文 2 か所 (「両方の指標で1位に立つのは北海道」「水泳プール数でも投資額でも全国1位」) を事実に直して再審査中 (ブランチ fix/blog-titles-rank-suffix・未 push)。軽微: seoTitle の年が 2021 年だけで、図に 2022 年が混じる (quality-gate の warning)。cereals-group と campsite の 2 本は題を直して審査 PASS (2b902b94e)
- **追補 (2026-11-30)**: 公開中の cc-estat-13-agri-sankey のスマホ用の図は値が 1 つも出ていない
- **追記 (2026-12-01・地方債の記事の改稿で確認)**: ① local-government-debt-burden の local-debt-ratio-ranking.svg は題が枠の右端を越え (推定 1720 > 1016)、local-debt-map.svg は出典の行に出典名が無い (quality-gate の warning) ② `refresh-article-data-years.mjs --pull` は `-dark.svg` を取らず、直後の記事が gate で止まる ③ `contents/blog/README.md` の題と手順が旧パス `docs/21_ブログ記事原稿` のまま。 ④ 型の順位図と地図は data JSON の副題が「2022年度」でも描画が「2022年・」になる (同じ記事で確認)。 ⑤ 散布図の型は軸名と題を指標の title だけから作り、記事側で分母を題に出せない (`apps/admin/lib/type-chart-input.ts` の `scatterChartFromArticleData`)。


### [BLOG-MOBILE-READABILITY-01] 長い分析記事をスマホで読める長さと形にし、目次・広告の間隔を記事の長さに合わせる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-11-18] [領域:サイト]

- **背景 (2026-11-18 オーナーがスマホで読んだ感想)**: `/blog/capital-city-buying-patterns-47` (2026-11-09 公開) の箇条書きと段落が長く読みにくい、画像が出ていない気がする、文字数が多い、広告をもう少し置ける、目次を開閉できる UI にできないか。
- **実測 (2026-11-18・幅 375px の内蔵ブラウザ)**: ページの高さ 21,868px (画面 27 枚分)。本文の地の文 約 8,900 字 (型 Q の目安 2,400〜3,200 字の約 3 倍)、見出し 10 本。段落 39 個は中央値 207 字・上位 1 割 262 字・最大 377 字で、本文の幅 293px・16px では 1 段落が中央値で約 12 行、最大で約 21 行。箇条書き 15 項目は中央値 86 字・最大 178 字。目次は 10 項目で高さ 330px。広告の段は 4 つ (y = 5,283 / 9,663 / 14,592 / 19,760、各 332px) で、間隔は 4,400〜5,100px (画面 5〜6 枚)。図 5 枚は R2 で 200 を返し中身も正しい (スマホの UA と Referer の curl で確認) が、内蔵ブラウザでは別の記事の図も読み込めず、実機で表示されるかは未確認。図のうち 3 枚は表示の高さが 183px で、スマホでは小さい。保存された PDF に図が無いのは、遅延読み込みの画像を表示前に保存した可能性もある。
- **済み (2026-11-18)**: 図はオーナーのスマホで表示された (内蔵ブラウザで読めなかったのはブラウザ側の制限)。
- **次 (実行順)**: ② 記事を 2 本に分ける。核の答え (差の約 8 割は量) を 3,000 字前後に縮め、似た買い方の市のまとまりの分析を別記事にする。手法の検証は「データについて」へ寄せる。公開済み記事の改稿 = R2 の本文の上書きなのでオーナーの承認を取ってから。③ 段落 200 字超・箇条書き 1 項目 80 字超を `quality-gate.mjs` の警告にする案は、先に公開済み記事での該当件数を数えて境界を決める (`blog-quality-standards.md`「ゲートを足す前にコーパスで該当率を測る」)。④ 目次は見出し 6 本以上の記事だけ、先頭の数項目を見せて「すべて表示」で開く形にする (`ArticleTableOfContents.tsx`。記事カードの中に枠を作らない規則は守る)。⑤ 広告の段の数を見出しの数 (最大 3) ではなく本文の長さで決める案 (`ad-row-positions.ts` の `adRowTargets`) は、② で記事を縮めた後に、ほかの長い記事の間隔を測ってから判断する。
- **停止条件・禁止**: 記事の改稿と分割はオーナーの承認なしに R2 へ出さない。広告を増やす変更は事業戦略 (`docs/00_プロジェクト管理/02_事業戦略.md`) の配置の方針と照らす。
- **完了条件**: 記事が 2 本に分かれて公開され、核の記事の地の文が 3,500 字以下。目次の開閉が見出し 6 本以上の記事で動く (localhost で確認)。
- **進捗 (2026-11-24・e022c2b30)**: ④ の目次の開閉は 3184754ed で入っていたので、テストで固定した。③ を公開 R2 の 861 本で測った: 200 字を超える段落は 16,938 中 2,503 (14.8%・67.0% の記事にある)、80 字を超える箇条書きは 4,620 中 478 (10.3%・19.7% の記事)。閾値は未決。記事の分割と再公開は承認待ち。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開・R2 正本の上書き。理由: 地の文約 8,900 字で目安の約 3 倍

### [CONTENT-FOLLOWUP-01] 記事・図・計測に残る不具合 (第 4 波の実行で見つけた分)
タグ: [コンテンツ品質] [種類:不具合] [実行:sweep] [起票:2026-11-14]
- **2026-11-30 の棚卸し**: 次の 1 段: population-decline-land-price-divergence の再審査

- **済み (2026-11-14・4d4b0436c)**: 1 (図の型)・4 (表記)・5 (計測と設定) は直し、テストで固定した。
- **残り (ブログの是正)**: population-decline-land-price-divergence の本文は、review.md (PASS・2026-09-05) が記録した SHA-256 と一致しない。blog-critic で審査し直し、review.md を更新する。是正キューの telework-gap-tokyo-6x は 2026-06-21 から in-progress のまま、contents/blog に原稿が無い。是正キューから外すか、原稿を書いて進めるかを決める。source.json が kind: derived で year を持たない図だけの記事は、図の年の古さの検出から漏れる。図の年を記録させるか、検出側で記事データの year を読むようにする。
- **残り (背景)**: 送り箱の 5 記事 (adult-sandals・avg-salary-police・bedding-group・dried-udon-soba・elderly-welfare-expenditure の各 prefecture-gap 系) には、git に記事固有の背景が無い。公開フラグを立てる前に、Codex で背景を作って git に置く。
- **残り (判断)**: data/products/competitor-scan.csv の category 列は作業者が分類した。境界の出品 (商圏分析を受注に、BOOTH の営業先リストと政党データの本を統計データに、ココナラの財務テンプレートをその他に) を、オーナーがこの分類のままでよいか確かめる。推奨は「分類の基準を 1 行ずつ台帳に書いてから確定する」。根拠は、基準が無いと次の観測で同じ出品の分類が揺れるため。商品の台帳の「商品群に入らない商品 9 件」は、2026-11-15 のオーナー承認で「Kindle 取り下げ・保留」(kdp-stopped) に入れて決着した (`829adf03f`。未分類 0)。
- **残り (観測)**: 次の本番反映の後、週次 GA4 の nav-click-surfaces.csv から unlabeled × api の行が消えることを確かめる。正規化 snapshot の生成ログに「時刻を引き継いだ=」の行が出て、変わっていない分が送られていないことを確かめる。
- **追補 (2026-11-14)**: 直した後もタイル地図の 4 文字の市名 (宇都宮市・名古屋市) は、短縮した「さいたま」より小さく描かれ、字の大きさが揃わない。`build-topic-queue.mjs` は自動の候補に無い pending の企画を作り直しで消すので、手で足す正規の入口が無い。quality-gate の factual 照合は「東京・千葉・埼玉・神奈川の4都県がそろって上位10位」の順位を最初の県の順位として読み、正しい文を RANK_MISMATCH にする。
- **完了条件**: 2・3 の対象記事を是正キューか該当カードで扱っている。6 のオーナー確認の結果が台帳に反映されている。観測の 2 点が実測で確かめられている。
- **追補 (2026-11-14・古い年の記事の取り直しで見つけた分)**: 是正キュー (22:53 生成) が古い年の一覧 (23:59 生成) より先に作られ、data-refresh レーンの 126 件が今の一覧に無い古い判定のまま残る (キューを一覧の後に作る順に直す)。`bonito-catch-prefecture` は一覧に古いと載るのに、`refresh-article-data-years.mjs` は取り直す図を見つけない。`article-factual-check` は「2024年の1位は兵庫」「前年は20位」のような過去年の順位も最新年の data と照らして RANK_MISMATCH にする (今回 5 本で言い回しを避けた)。本文に書く過去年の順位や回数を R2 の全年値と照らす検査が無い (critic が 3 本で数え間違いを見つけた)。R2 の values.json の rank は同じ値の県で順位が割れる年がある。`fresh-udon-soba-consumption-prefecture-gap` の本文に内部ラベル「[仮説B]」が残る。
- **追補 (2026-11-14・品質検査の誤検知の修正で見つけた分)**: `article-factual-check` の `mentionsForeignMetric` は指標名を拾う正規表現に県名と助詞まで入り、「埼玉県の出荷額は42.4兆円」のように指標名を書いた誤った値を検出しない。公開記事 254 本に VALUE_MISMATCH が 118 件 (47 本) 残り、うち 48 件は単位「人（人口10万対）」の「万」を桁の接頭辞として読んだ 10000 倍の誤検知 (`unit-semantics-standards.md` §5 の「誤検出 0」と食い違う)。CORRELATION_MISMATCH は、一部の県を除いて計算し直した相関係数を散布図全体の値と比べて警告する (fertility-rate-prefecture-gap の −0.44)。
- **追補 (2026-11-25・記事の書き直しラウンドで見つけた分)**: `bonito-catch-prefecture` の公開版は今の ci-factual-gate で RANK_MISMATCH 4 件になり、再公開すると止まる。「漁獲量4位の東京都は868グラムで19位」の 19 位 (購入数量の順位) を漁獲量の順位として照らす誤検知。quality-gate の VALUE_MISMATCH は、増減額・過去年の値・同じ県の別の指標を最新年の同じ指標の値と照らして warning を出す (automotive-industry-transformation-map で 6 件、birth-death-gap-decline で 3 件。後者は東京の出生数・死亡数を婚姻率と照らした)。 quality-gate のリンク検査は、R2 に値の無い `/ranking/nursery-waiting-children-rate` (本番 404) へのリンクを見逃した (waiting-children-progress の書き直しで critic が見つけて外した)。
- **追補 (2026-11-17・学力×生活習慣の記事を書いて見つけた分)**: `npm run content-types:check` が「個別の指定の宛先が無い」を 6 件出す (blog:general-hospital-bed-occupancy-rate・inpatient-rate-aging-burden・software-engineer-income-gap・telework-gap-tokyo-6x・total-fertility-rate・wheat-flour-consumption-food-culture-gap)。6 本とも公開 R2 の article.md は 200 で、非公開の一覧にも無いので、検査が宛先を引く一覧 (記事台帳か all.json) に入っていない理由を調べ、台帳側を直すか指定を消す。ブログの散布図の型は、指標名が長いと題が枠の右端を超える (`academic-achievement-lifestyle-habits` の tutoring-math-scatter.svg で推定 1054 > 1016)。題を型の側で折り返すか短縮する。散布図の SVG の題は、data の JSON の `title` ではなく指標のラベルから組まれている。軸名も定義名のままなので、合算の指標 (朝食の「している」+「どちらかといえば、している」) に「毎日食べている」が残る。生成側に題の短縮と表示名の上書き口を足す。同じ記事の残り: critic の再審査で PASS (MINOR 2 件。冒頭の「東京都や上位 5 都府県を外すと」の掛かり方、中 3 の節の「2 学年で同じ向き」の主語を通塾率に限る) は本文を直すと審査の SHA が変わるので未対応。公開後、既存記事 `academic-achievement-test-prefecture-ranking` の学習塾の [仮説] の箇所からこの記事へリンクを足す (公開済み記事の改稿なので審査を通して再公開する。R2 の記事本文の上書きなのでオーナーの承認待ち。関連記事の欄からの相互リンクは 2026-11-17 に本番で両方向とも確認済み)。
品質ゲートの VALUE_MISMATCH は、図の無い指標の本文の値 (自己肯定感の 89.3 / 89.0 / 88.2) を、近くにある別の指標 (朝食) の図の値と照らして誤検知する。
- **移した残り (2026-11-24・旧 PRODUCT-SALES-READINESS-01)**: Kindle S2-01 旧版のレビューで、ランキングの公開本文に誤りが見つかったまま残る (DID 可住地分母、死亡率と件数、従属人口指数と就労者、都道府県率の合算、単純平均と全国値、相関からの因果・算術の誤り)。原典で計算し直し、ランキングの解説の担当 (ranking-content-author) へ直しを渡す。
- **UI-FIX-BLOG-ARTICLE-20261011 から受けた 3 件 (2026-11-24・週次 UI の指摘の owner)**: ① 2050 年の Geo 記事の本文に出る運用用語「保存則」を読者向けの言葉にする ② child-height-regional-gap の図のデータの欠け ③ cc-estat-04-aging-heatmap の図の文字。どれも R2 の article.md の改稿と再公開が要る。
- **進捗 (2026-11-25・c0e99dfd1)**: `article-factual-check` の誤検知 2 点 (複数県の列挙・過去年の順位) を直し、本当の誤りを検出するテストも足した (63 件通過)。残り: 別指標の順位の誤検知 (「漁獲量4位の東京都は…19位」)、quality-gate の VALUE_MISMATCH の別年・別指標、リンク検査の穴。
- **進捗 (2026-11-25・b8624d157)**: 1 文の 2 つ目の指標の順位を対象指標の順位と取り違える誤検知 (「漁獲量4位の東京都は…19位」) を直した (detection テスト 65 件通過)。残り: quality-gate の VALUE_MISMATCH の別年・別指標、リンク検査の穴。
- **追補 (2026-11-28・W47 週次レビューで見つけた分)**: ① 施策 `BLOG-WAVE-2026-11-16-manual` に `[target: ±N 単位]` が無く、audit-operations-cycle の effect-target-ratchet が FAIL する。想定効果を根拠つきで書くか、target を持たない施策として扱う ② 週次監査 survey-taxonomy でブログの未解決が 1 件 (`energy-demand-stacked`) 残る。記事を調査に紐付けるか、対象外にする。
- **2026-11-29 観測 (NotebookLM の文案試行)**: ① `extreme-heat-days-prefecture` は title が「猛暑日日数ランキング」だが、データは日最高気温の月平均の最高値で、本文も猛暑日日数ではないと書いている。title・seoTitle を指標に合わせる。② `public-bath-count-per-100k-prefecture-gap` は本文が「何で割った値か確認できない」と書き、題にも分母が無い (指標は人口10万人当たりの想定)。指標の定義を確かめて分母を明記する。
- **2026-11-29 観測 (改稿 5 本の critic)**: ① `data/metrics/public-bath-count.ts` と `public-bath-count-per-100k.ts` の題は「公衆浴場数」だが、critic は中身が一般公衆浴場 (銭湯など) だけだと指摘した (47 県合計 2,847 が厚労省の一般公衆浴場と一致)。元統計の定義を確かめ、ランキングページの表示名を直す。② 公開中の `welfare-civil-edu-trend.svg` が中身の無い折れ線。生成か公開のどの段で空になったかを調べ、空の SVG を公開前に止める。③ quality-gate の VALUE_MISMATCH が「約18.7%の埼玉県、約17.4%の大阪府」で次の県の値を前の県に結び付ける誤検知。④ `child-height-regional-gap` と `middle-school-height-east-west-puzzle` が同じ中2男子の身長を扱う重複記事。⑤ 5 本の改稿ドラフトは worktree `bold-faraday-b84d25` の `contents/blog/` にあり未公開。公開は `publish-blog.yml` に元の published_at を渡す (渡さないと公開日が当日になる)。
- **2026-11-29 観測 (改稿の修正担当)**: ⑥ `manufacturing-aichi-dominance` の旧形式の図 11 枚は `generate-article-charts --validate` でエラーになるが quality-gate は通る。⑦ 47 県がそろわない 10 件のデータで図を作り直すと、題・単位・年の無いカードが警告なしで出る。⑧ quality-gate の `ratio-wrong` が「民生費の32年で約3.6倍」を図の別の比と比べて誤検知する。⑨ ①の指標名は厚労省 令和5年度衛生行政報告例の概況の一般公衆浴場の値と 47 県合計が一致することを確認済み。
- **2026-11-29 観測 (再審査)**: ⑩ `quality-gate.mjs <slug>` の形では下書きの PASS の `review.md` が認識されず、`contents/blog/<slug>` を渡すと認識される (同じ下書きで blocker の数が変わる)。①指標名 (一般公衆浴場)・④重複記事・③誤検知は上記と同じ。②公開中の民生費の推移図は空のままなので、改稿の公開で差し替える。
- **2026-11-29 対応と残り**: 検査の穴 ②③⑥⑦⑧⑩ はコードを直した (⑥は公開中に 123 記事・230 枚あるため warning)。①の指標名は「一般公衆浴場数」へ直した。残り: ⑪ 旧形式の図 230 枚を型で描き直し、warning を blocker に上げる。⑫ `quality-gate.content-followup.test.mjs` と新しい検査を `blog-quality-standards.md` の対応表と CI のテスト一覧へ登録する。⑬ 公開版の `welfare-civil-edu-trend` は空のままで、改稿 (#1310) の公開で差し替える。⑭ `annual-clear-days` は最新の 2020 年が 11 県分だけで順位と倍率を出している。
- **① 済み (2026-12-06・オーナー判断)**: `BLOG-WAVE-2026-11-16-manual` は判定不能のまま終了し、`data/improvement/gsc-improvement/closed-waves.json` に理由と証拠を記録した。effect-target-ratchet は PASS に戻った。
- **観測 (2026-12-05・W48 週次レビュー)**: `BLOG-WAVE-2026-11-16-manual` の `[target:]` 欠けで GSC 入力契約の effect-target-ratchet が 2 週続けて FAIL (`audit-operations-cycle.mjs --stage review-input --week 2026-W48`)。

### [CI-TOOLING-FOLLOWUP-03] CI と開発の道具に残る穴 (第 4 波の実行で見つけた分)
タグ: [インフラ・計測] [種類:改善] [実行:sweep] [起票:2026-11-14]
- **2026-11-30 の棚卸し**: 次の 1 段: 移動の道具の fixture の書き換えの修正

- **packages/ops の themes の型 (2026-11-21・SCRIPTS-TO-PACKAGES-02 から)**: `packages/ops/tsconfig.checkjs.json` に `src/themes/**/*.mjs` を足すと型エラー 76 件。JSDoc で直して範囲に入れる。`ingest-bridge-inspection-age.mjs:33`・`ingest-shelter-applicability.mjs:38` の ROOT を `process.cwd()` からファイルの位置へ直す。
- **Node 26 で Cookie の同意の帯のテストが落ちる (2026-12-12 観測)**: この Mac の Node は v26.14.0 (リポジトリの指定は `.nvmrc` 22)。`cd apps/web && npx vitest run src/components/layout/__tests__/cookie-consent-banner.test.tsx` が「同意すると帯が消え…」で `TypeError: Cannot read properties of undefined (reading 'setItem')` を出して落ちる。[仮説] Node 26 の組み込みの `localStorage` が jsdom のものを覆う。検証: Node 22 で同じコマンドが通るかを見る。通れば vitest の環境で `localStorage` を jsdom のものに固定するか、手元の Node を 22 にそろえる。
- **移動の道具の穴 (2026-11-21)**: `npm run claude:scripts:move` は、テストの中の fixture の文字列 (`'../../../../packages/x'` のように、移した先で実在するパスに偶然当たるもの) を相対 import と取り違えて書き換え、一覧にも出さない。テストの中の文字列リテラルを対象から外すか、書き換えた行を一覧に出す。
- **済み (2026-11-14・fe3988b31)**: 項目 1〜7 は修正し、直す前に落ちて直した後に通るテストで固定した。 (参照: 64f91ead9)
- **済み (2026-12-03)**: geo.analyses の contentId の台帳 ref (business-plan.content-opportunities) は台帳ごと廃止した。contentId の整合は packages/data-configs/src/geo/validate.ts の validateGeoContentIds が見る。
- **残り (計測)**: 最大の負荷は middleware ではなく Worker 全体なので、Worker 全体のサイズを測る。手順は、OpenNext で build してから `wrangler deploy --outdir bundled/ --dry-run` の Total Upload を読み、64 MiB と起動時間の上限 1 秒と比べる。
- **完了条件**: Worker 全体の Total Upload の実測値と上限の比較が、このカードに書いてある。
- **追補 (2026-11-14)**: `.claude/scripts/page-quality/__tests__/ui-findings.test.mjs` は `node --test` だけでは `lib/ui-report` を解決できずに落ち、`node --import tsx --test` なら通る。どの入口で回す前提かをファイルの冒頭に書くか、tsx 無しで動く import に直す。`push-r2-wrangler.ts` には diff-push-r2 の止め (一覧失敗・正本の上書き・読み戻し) が無いのに、`.claude/scripts/blog/` の 4 スクリプト (backfill-source・resolve-scatter-axes・rerender-ranking-columns・restore-findings-from-svg) と `push-article-md-r2.ts` の冒頭がローカルからの反映の経路として案内している。案内を workflow に直すか、同じ止めを通す。
- **追補 (2026-11-14)**: `apps/web` の `ranking-header-density-contract.test.ts` は `process.cwd()` に頼っていて、リポジトリのルートから vitest を走らせると ENOENT で落ちる (apps/web からなら 5 件通る)。
- **追補 (2026-11-19)**: `.claude/scripts/lib/__tests__/lib-tests-wiring.test.cjs` は `.ts` の lib テストを配線の検査の対象にしていない (`dataset-registries.test.ts`・`r2-key-classes-run-sh.test.ts` は手で `test:claude-lib-contracts` に入れた)。`.ts` も対象に足す。
- **追補 (2026-11-19)**: 地域コードの直書きの検査 (`packages/area/scripts/check-area-year-entrypoint.mjs`) の基準に、`.claude/scripts` の既存の直書きが載っている (apps と packages は 2026-11-19 に正本へ置き換え済み)。スクリプトを触ったときに `@stats47/area` か鏡 `lib/prefectures.cjs` の関数へ替え、基準を減らす。 ほかに 2 つの写しが残っている。`packages/area-profile/src/highlights/select-area-highlights.ts` の `PREFECTURE_COUNT = 47` は、SNS のスクリプトが相対パスで直接読む「パッケージの外を import しない」契約のため残した (契約を見直すか、`@stats47/area/area-code` だけは読んでよいことにする)。`packages/data-configs/src/open-data-catalog/normalized-table.ts` と `src/area-axis.ts` は `@stats47/area` ではなく `../../../area/src/constants/prefecture-codes` を相対パスで読んでいる (出口 `@stats47/area/area-code` に替えられるか確かめる)。
- **追補 (2026-11-19)**: `npm run preflight:pr` は workspace の CI 契約 (`.claude/scripts/lib/__tests__/workspace-ci-matrix-contract.test.cjs`) を回さない。PR #1288 で `ops`・`ui-theme` にテストを移したのに `testPolicy` が `none` のままで、手元の preflight は通り CI の Static Gates で初めて落ちた。再現: `node --test .claude/scripts/lib/__tests__/workspace-ci-matrix-contract.test.cjs`。preflight の一覧に足すかを決める。
- **追補 (2026-11-15)**: Codex のセッション (`OPENDATA-ARCHIVE-01`) は `agent:session` に cwd を本体 (`/Users/minamidaisuke/stats47`) として登録していたが、実際の編集は別 worktree `/Users/minamidaisuke/stats47-opendata` で行っていた。このため本体で登録する別セッションに毎回「重複の可能性」の警告が出て、実際に重なる場所は検知されない。登録時に `git rev-parse --show-toplevel` の値を cwd に使っているか (`.claude/hooks/session-guard.js`) を確かめる。
- **追補 (2026-11-21・週次レビュー W46)**: `npm run reference:expansion -- status --json` などの `--json` 出力は npm のバナー行 (`> ...`) が先頭に混ざり、そのまま JSON.parse できない (`npm run -s` で回避できるかを確かめ、手順書の例を直す)。`.claude/todo/weekly.md` が土曜のレビュー前に次週分へ上書きされ、前週の Must の checkbox の実績が git 履歴にしか残らない (W46 のレビューは 719098a3db の版から読んだ)。週次計画の上書きの時点をレビューの後に揃えるかを決める。
- **追補 (2026-11-21・週次レビュー W46)**: `audit-operations-cycle.mjs --stage plan --week 2026-W48` を週の途中に実行すると、まだ終わっていない週の snapshot・verdict・review を FAIL と出す。weekly-plan の SKILL.md の手順は `--week` を省いている。計画の段で渡す対象週 (レビューした週か計画する週か) を SKILL.md に書く。
- **進捗 (2026-11-25・be584216d)**: `ranking-header-density-contract.test.ts` をテストファイルの位置基準にし、ルートからでも通るようにした。ほかの `process.cwd()` 基準のテストは未調査。
- **追補 (2026-11-25)**: `products:analysis:check` と `products:landing:check` は `.local` の生成物 (data-packs・product-portfolio) が無い環境で必ず落ちる。「生成物なし」と分かる出力にするか、生成してから走らせる。
- **移動の道具の穴は 2026-11-30 に直した (cd7805d14)**: テストのファイルでは、import・require・mock・ROOT の式にある相対パスだけを書き換え、ほかの文字列は書き換えずに「書き換えなかった相対パスの文字列」として一覧に出す (move-script のテスト 12 件通過。直す前は fixture が書き換わって落ちた)。テスト以外のファイルの同じ形の文字列は今までどおり書き換える。残り: themes の型エラー 76 件、geo.analyses の contentId 3 件の判断、Worker 全体のサイズの計測
- **① の是正 (2026-12-06)**: `fetch-metrics-weekly.yml` の URL Inspection の「Commit results」で、rebase が `backlog.md` だけで衝突したら `resolve-backlog-conflict.mjs` でカード単位に解いて続け、解けなければ rebase を戻して落とすようにした。CI での実地は次の run (2026-12-12) で確かめる。
- **① の観測 (2026-12-10)**: 11-27・12-04 の 2 週は同じ衝突で落ち、URL 検査の記録が 11-21 で止まっていた。手動で起動した run 48515789366 (only=url-inspection) は success で、12-10 の CSV と是正キューの更新が develop に入った。この run では rebase が衝突しなかったので、衝突を解く経路の実地は 12-12 の定期の run で確かめる。
- **観測 (2026-12-05・W48 週次レビュー)**: ① の衝突が 2 週続いた。run 47443889786 の「GSC URL Inspection」の step「💾 Commit results」が `.claude/todo/backlog.md` の rebase 衝突で落ち、url-inspection-freshness が FAIL (最新 11-21・14 日)。この job が backlog.md を書かないようにするのが先 ② の credentials-missing が Mac mini の本体のチェックアウトで再発 (`refresh-measurement-cycle.sh` の google-admin audit-api が非 0、`dims=unreadable`) ④ `weekly:collect` (`scripts/scheduled/weekly-saturday.sh`) がアフィリエイト停止 (2026-11-12) 後も ASP の巡回の段 scout-asp を回し、offer profile 不在 8 件で毎週失敗する。段を外すか止める ⑤ DG077 が W50 計画の `RELATED-ARTICLES-EFFECT-01` (サイト回遊の施策) を Metric が ga4 なので領域「管理」に数える。`strategy-lanes.cjs` の領域の対応を確かめる。
- **観測 (2026-12-12・W49 週次レビュー)**: GA4 の設定監査 (`data/google-admin/audits/<週>.json`) が W48・W49 と 2 週続けて前週と比べられていない。上の ② の `property-assert:credentials-missing` と同じ原因かを確かめる。

### [AGENT-EFFORT-PIN-01] SEO の作業で使う 5 体の agent の effort を明記し、呼び元からの継承をやめる
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-12-12] [領域:管理]

- **事実**: `gsc-analyst`・`devops-runner`・`improvement-triage`・`survey-curator`・`ranking-ui-manager` は frontmatter に `effort` が無く、呼び元のセッションの effort を継承する (`.claude/rules/model-prompting.md`「effort を継承させない」)。2026-12-12 の GSC の作業計画で、割り当てを gsc-analyst = high、ほか 4 体 = medium と決めた。
- **次**: `npm run model-usage:canary` で、答えが分かっている課題 (12-12 の GSC の未登録の診断) を使って現状と比べ、品質が落ちなければ frontmatter に `effort` を書く。モデルと effort を同時に変えない。
- **完了条件**: 5 体の frontmatter に `effort` があり、canary の比較結果が `.claude/state/metrics/prompt-evals/` に残っている。

### [AGENT-DORMANT-CONSOLIDATE-01] 起動の記録が無い agent 40 本を、統合するか休眠にするかを決める
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:管理]

- **事実**: agent 59 本のうち起動の記録があるのは 19 本 (model-usage W29〜W47 と会話記録 132 本)。残り 40 本の description 6,012 字が毎回の一覧に載る。40 本とも名前で 3〜40 ファイルから参照されている。
- **選択肢**: (a) 系統ごとに統合する (theme 5 本・ranking 5 本・A8/ASP 5 本・UI レビュー 3 本)。(b) 定義を残し、一覧に載らない置き場へ移す (IG 停止中の instagram-strategist など)。(c) 変えない。推奨は UI レビュー 3 本と A8/ASP 5 本から (a)。
- **完了条件**: 系統ごとの扱いを決め、決めた分の定義と参照 (`check-agent-skill-consistency.cjs`) が一致している。`SKILL-AGENT-RULES-TO-CHECKS-01` とは別の範囲 (あちらは定義の中身)。
- **2026-11-30 オーナー判断 (判断表)**: 統合。理由: カード推奨は UI レビュー 3 本と A8/ASP 5 本から

### [SKILL-INVENTORY-TRIM-01] skill 161 本の登録の前提を決め、使われていない 8 本と重なる組を整理する
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:管理]

- **事実**: `<群>/<名前>/` の入れ子なので Skill ツールに 1 本も登録されていない (09-14 に `Skill("weekly-plan")` が Unknown skill)。
- **判断**: 「Read する文書」の前提を明文化する (起動時 0 token) か、平坦にして登録する ([概算] +約 2 万 token/会話)。推奨は前者。
- **完了条件**: 前提が `skill-code-placement.md` か skills の README に 1 段落で書かれ、8 本と重なる組の残す・統合・削除が決まって反映された。
- **オーナー決定 (2026-11-24)**: 推奨どおり 「Read する文書」の前提を明文化する (平坦にして登録しない) を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: skill-code-placement.md か skills の README に前提を 1 段落書き、8 本と重なる組の残す・統合・削除を洗う
- **進捗 (2026-11-24・0d40b31fb)**: 前提の段落 (skill は Skill ツールに登録しない「Read する手順書」) を `skill-code-placement.md` に書いた。残りの「使われていない 8 本」はカードに名前が無く、静的な参照が 0 本なのは `dev/strategic-compact` と `ges/render-ges-ports` の 2 本だけ。`/名前` で呼ぶ使い方は参照に残らないので、消してよい証拠にならない。どれを消すかを決める。
- **追補 (2026-11-28・W47 週次レビューで見つけた分)**: ① `fetch-metrics-weekly` run 46085381744 の job「GSC URL Inspection」は、step「💾 Commit results」の rebase が `could not apply 8e6bbbd9... chore(gsc): URL Inspection daily snapshot 2026-11-28` で衝突して落ちた (fetch・PSI は成功)。同じ run の別 job の commit と同じファイルを書いていないかを確かめ、衝突しない書き戻しにする ② `refresh-measurement-cycle.sh` の google-admin audit-api が `property-assert:credentials-missing` で非 0 終了し、GA4 設定監査 (`data/google-admin/audits/2026-W47.json`) が読めない。この Mac で使う認証情報の置き場を確かめる (**済み 2026-12-01**: 原因は週次レビューが worktree `~/tmp/stats47-wr-<週>` で動き、本体のチェックアウトの直下にある鍵を見つけられないこと。W44〜W46 は ok。CI の外では本体の鍵を env で渡すようにし、worktree で `assert=ok`・custom dimension 36 件・突合 confirmed-registered 54 を確かめた。同日の本体での監査でも GA4 の設定は正常: web stream 1・AdSense のリンク ok・拡張計測の履歴の page_view は無効 (二重計測なし)・BigQuery の日次書き出し 1 件) ③ `AD-LAYOUT-WEEKLY-CAPTURE-01` は `.claude/todo/annual.md` 280 行にあり `backlog:waits` にも出るが、`check-review-cadence.mjs` の `loadIdIndex` (parseAnnual) が ID として拾わず、レビューの振り分け先に使えない。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: 参照 0 の 2 本は消さず、残り 6 本の名前を先に特定する / なし

### [CI-TOOLING-FOLLOWUP-04] CI の run の無駄と名前のずれ (2026-11-22 の全体の洗い出しで見つけた分)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: ブログ索引の差分更新の設計

- **索引の作り直し**: `blog-auto-publish.yml` は 1 run で 515 秒 (18.9 分の 27%)。11-09 は 7 時間で 8 run。差分だけ更新できるかを索引の作り方で確かめ、できなければ同時期の push を 1 回にまとめる。
- **CodeQL の二重**: 既定の設定の "codeql" (105 run・中央値 4.3 分) と `security-scan.yml` の CodeQL step (243 秒・80 run) が両方動く。片方にまとめる。
- **起動しない workflow**: 13 日で 0 run の dispatch 専用が 10 本 (backlog-routing-policy-weekly・post-threads-scheduled・threads-token-refresh・commute-flow-ingest・google-admin-settings・infra-history-publish・kakei-axis-charts・ksj-aggregate-ingest・regenerate-blog-svgs・generate-ogp-images)。estat-ssds-enum は名前が weekly で schedule が無い。30 日の run 数で確かめ、名前と起動条件を合わせるか消す。
- **完了条件**: 3 項目それぞれに、直した結果か残す理由が書いてある。
- **進捗 (2026-11-24・a1c5d1d00)**: 起動しない workflow の名前を起動条件に合わせ、CodeQL は既定の設定が登録を持つので workflow 側を `upload: never` にして job summary への出力用に残した。残りは、公開があった run の索引の差分更新 (今は全記事を読む作り)。
- **追加 (2026-11-24)**: `check-estat-entrypoint` は `quality-gates.json` の trigger に pull_request が無く、PR の CI で走っていない (CI-SPEED-PRECOMMIT-TRIM-01 で pre-commit に残した)。PR でも走らせる。
- **進捗 (2026-11-25・9d37d3658)**: `check-estat-entrypoint` を PR の検査でも走らせるようにした (PR 上の実行は未確認)。残り: blog-auto-publish の索引の差分更新 (索引の作り方の変更が要る)、CodeQL の二重、起動しない workflow の整理。
- **追補 (2026-11-25)**: `build-sitemap-ranking-keys.cjs` の先頭コメントの「生成日:」は `sync-snapshots.yml` の `git diff -I '最終生成日'` に一致しないので、日付だけの差分で commit が出るかを確かめる。`pre-bash-safety.js` の `branch-workflow` advisory の `pattern` 欄は判定に使われなくなった (掃除)。`data/estat/ssds-candidates*.json` の手編集は件数の不一致でしか止まらない。node_modules のキャッシュの key 名が `node20` のまま。`internal-link-audit-weekly` の最新 run は 10-24 で、`data/blog/internal-link-audit.json` は 11-07 の記録のまま。月次の `data-refresh.yml` (11-05) は cancelled のまま。
- **2026-11-30 (data-refresh run 46351816008)**: 依頼ファイルを消費する段が `git add -A packages/data-configs/src/expected-shape-anomaly.ts` で (2026-11-30 に `data/metrics/quality/shape-exceptions.ts` へ直した。main 反映後に効く) `fatal: pathspec ... did not match any files` を出す (`|| true` で run は成功)。ファイルが移ったのに workflow のパスが古い。現在の置き場へ直す
- **2026-11-30 (data-refresh run 46352118805)**: 段「Regenerate official national series」が `nurse-salary: officialでは扱えないsource.kind: estat` で exit 1 になり、後に続く「Regenerate scoped ranking snapshots」が走らなかった (値の push は済んでいた)。(2026-11-30 に訂正) 止まるのは「R2 に公式の全国系列があるのに、今の設定では公式の作り方で作れない指標」で、古い系列を黙って残さないための意図的な止め。コードは変えない。nurse-salary は recipe を sampleCount に替えたので公式の作り方に当たらなくなった。系列を消すか作り方を替えるかを決める。今回は sync-snapshots の ranking-values を 2 指標で起動して補った (run 46352382555)
- **追補 (2026-11-30)**: `check-agent-skill-consistency.cjs` が `audit-national-average-wording.mjs` と `audit-data-source-mismatch.mjs` を孤立と警告する
- **追補 (2026-11-30)**: `npm run check-datasets -- --refs` が `data/sns/buzz-map/specs` の市区町村コード 01695〜01700 の参照切れを警告する
- **追補 (2026-11-30)**: ① `deploy-workers.yml` の ingest-changed-metrics は external の指標を除かず `data-refresh.yml` へ渡すので、external の定義だけの反映で全件 skip の失敗になる (コードの読み取り。未実行) ② `data/metrics/` の 14 本の `provenance.restore` が実在しない `.claude/scripts/open-data/ingest-metric.mjs` を指す (実体は `packages/ops/src/open-data/ingest-metric.mjs`)
- **追補 (2026-11-30・毎日のタスクの統合)**: ① memory `project_page_quality_ui_review.md` が旧ジョブ `com.stats47.sns-image-review` (日曜 07:30) のまま ② `local-environment.md` の「上限 15 分で終了」は Mac の実装に見当たらない ③ 朝の入り直しは「期限切れ」だけが条件で、A8 は期限を持たず事前確認が常に「確認できない」なので入り直されない (変えるなら `RELOGIN_STATES` に unknown を足すが、毎朝ブラウザが開く)
- **追補 (2026-12-03・CI ワークフローの画面で定期実行の異常として出た 2 本)**: ① 解決 (2026-12-03): `affiliate-ga4-weekly.yml` をオーナー決定 (アフィリエイト広告は 2026-11-12 から全ページで停止) で削除した。 ② 解決 (2026-12-04): rail-layout の失敗は 11-25 の右レールを線で区切る変更 (`c645f115`、#1304) と 11-20 の /geo のレールの変更に検査が追いついていなかったためで、本番の不具合ではない。`399d5ef8`・`524d1d88` で検査を直し、#1307 (`0aee9038`) の main 反映後の run 46127534096 から成功が続く。カードの「最後の成功 11-14」は定期実行だけの日付で、rail-layout が最初に落ちたのは run 45581320978 (11-25)。どちらも `/ops/workflows` の「cron の異常」で見える。
- **済み (2026-12-03)**: affiliate-ga4-weekly を消した影響を直した。アフィリエイトの観測だけを見ていた収益計測ガード (`check-revenue-guards.mjs`・閾値・週次 workflow の段) を消し、判断ゲートの既存の state は 8 日より古ければ「判定元なし」と出す。

### [CI-PR-TARGET-BLOCKED-01] GitHub が pull_request_target を既定で止め、見張りの workflow が動かない
タグ: [インフラ・計測] [種類:不具合] [実行:対話] [起票:2026-12-03] [領域:サイト]

- **事象**: `pr-skip-ci-head-guard.yml` の pull_request_target の run が 2026-12-03 08:49 UTC から 3 回続けて startup_failure (run 47070026797・47072091113・47074434093。最後の成功は 2026-12-02 05:45 UTC)。注記は「GitHub restricts `pull_request_target` on public repositories by default」。GitHub 公式 (https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target#default-policy-for-pull_request_target、2026-12-03 確認) は、公開リポジトリで pull_request_target を止める既定の方針を 2026-12-02 から強制すると書いている。
- **影響**: PR #1323 のマージ (squash `abf396f45`、本文に skip 指定) で本番デプロイが自動起動せず、手で `gh workflow run deploy-workers.yml --ref main` を起動した (run 47089197462)。先頭が skip 指定のコミットのとき品質チェックを起動し直す job も動かない。workflow_run の job (承認待ちの起動し直し) は影響を受けない。
- **済み (2026-12-03)**: オーナー指示で ① を採り、squash の設定を `squash_merge_commit_title=PR_TITLE`・`squash_merge_commit_message=PR_BODY` に変えた (`gh api repos/uruhayato373/stats47 --jq .squash_merge_commit_message` で PR_BODY を確認)。`branch-workflow.md` に節を足した。
- **済み (2026-12-03)**: オーナー指示で、動かなくなった `pull_request_target` の 2 job と `deploy-workers.yml` の job `post-deploy-smoke`、その契約テストを外した。
- **残り**: 次の develop→main のマージで、手を触れずに `deploy-workers.yml` の push の run ができ、続けて Post-Deploy Smoke が workflow_run で走ることを確かめる。
- **完了条件**: 上の 2 つの run が確認できる。

### [PRODUCT-PACK-CONTENT-MISMATCH-01] データパックの目的文・出品文・見本画像が中身と食い違っている
タグ: [収益化] [種類:不具合] [実行:対話] [起票:2026-10-12] [領域:商品] [待ち:ログイン]

- **済み (2026-11-14・`b76197bfe`)**: SOURCES.csv の調査名欄は調査マスタの名前で書き、指標名と表名を入れない。
- **残り (承認)**: 今の販売 ZIP (v4、P-14 は v5) は旧 LICENSE (P-06 は教育機関、P-07 は本人のみ) と旧 SOURCES のまま。新しい版を生成して private R2 に保全し、note の添付を差し替えるか (note への外部変更・添付の upload は 1 日 10 回まで) をオーナーが決める。
- **残り**: 公開 note の有料本文の許諾範囲と P-11 の画像の説明が、実物 (1 法人ライセンス・地図の独立画像は各 1 枚) と合うかを読んで確かめる。Mac 版と Windows 版の Office での実機確認 (この Mac には Office が無い。P-14 v5 は owner-pending)。算出指標の行の URL は最初の親指標の URL のままで、親が 2 つある行は URL 欄に 1 つしか出ない。
- **完了条件**: 販売中の添付の SOURCES・LICENSE が今の生成と一致し、note の本文の許諾範囲が 1 法人と書かれ、全パックの Office 実機確認 (Windows と Mac) が記録されている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開。理由: パック 13 本の差し替えと同時に直せる

### [NOTE-READINESS-20261024] note記事台帳の未公開レコード60件を整理する
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-24] [領域:チャネル] [待ち:承認]
- **2026-12-04 前提の変更**: 「販売 54 件」は 2026-12-04 に削除した有料の下書きで、対象から外れた。

- **現在地**: 10/25、427公開・62未公開。元100下書きから25件公開・13件統合済み。証拠は `data/note/evidence/note-draft-publication-audit-20261024.json`。
- **方針 (10/24 の指示)**: 全件の公開を優先し、詳細な品質確認は後追い。実機未確認の記事は未確認と明示して公開する。P-01〜P-12 と P-14 の有料パックと Geo 検査キットは、ZIP・採用カバーを private R2 で照合して公開済み。QGIS 実機検証は後追い。
- **残件**: 販売54件（納品物未作成）、本文未作成6件、統計値未入力2件。現行パック証拠は `data/products/note-pack-regeneration-2026-10-24.json`。地図資料サービスは受付休止中。
- **カバー配信照合の残り**: P-03/P-04/P-08/P-09はnote上で公開済みだが画素差ゲートを僅かに超過しており、管理画面では反映待ちとして残す。値と理由は記事別監査の `publishedEvidence.coverPixelVerification`。公開画像と採用画像の目視差を確認し、必要ならカバーのみ再適用して再照合する。
- **公開後の図**: 人口密度の既存記事は本文一致で統合。未掲載の地図・上位図、欠けた箱ひげ図は既存記事に追補する。
- **停止条件**: 投稿先がstats47でない、本文・価格・有料境界・約束した添付物が存在しない、同題の公開記事がある場合は投稿しない。未確認操作は記事に明示する。
- **完了条件**: 残件を公開・配信照合するか、同題の既存公開記事へ統合し、未公開台帳を0件にする。作業コピーはR2照合後に削除する。

### [NOTE-COVER-DELIVERY-VERIFY-01] 文字込み生成カバーの配信検証をnote側の減色に対応させる
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-14] [領域:チャネル]
- **2026-11-30 の棚卸し**: 次の 1 段: 同じ型の別記事を負例に足したテスト

- **証拠**: 文字込みimagegen画像はnoteの公開PNGがpalette化され、画素平均差 (MAE) が旧閾値を超えて停止する。
- **担当・順序**: image-prompt-curator / note-manager。① この6件の元画像・公開配信画像で減色の再現条件を確認 ② 文字欠落・別画像・色反転・切り抜きの負例を揃える ③ 自動判定と配信SHA単位の目視確認を共通手順にする。
- **停止条件**: 差の原因を説明できない画像や負例が通る判定は採用しない。応答済みPOSTを再送しない。一律の閾値引き上げだけで解決しない。
- **完了条件**: 正常な減色は判別でき、負例は止まり、目視確認は採用元SHA・配信SHA・公開URLに束縛される。関連テストと既存の本文保全・アカウント照合テストが通る。
- **2026-11-04 追加の実例**: 旧形式126本の差し替えで `18-pr-magazine-rewrite` が MAE 5.11 (大差 0.23%) で停止した。公開画像と採用版を並べて同じ画像と確認し、POST は再送せず journal を手で `verified` に閉じた (`note-cover-refresh-ledger-34fc2c90884b49dc.json` の `inspection`)。99本の総当たり (9,702通り) では、同型カバーの `b-ref-prc-a48`/`a50` の取り違えが判定を通った。負例に同型の別記事を入れる。
- **2026-11-30 の 1 段 (5da2df2e7)**: 同じ型の別記事のカバーを 16 色に減色した負例を足すと、旧検査が通してしまうこと (red: matched true・MAE 2.38) を再現し、32px のブロックごとの誤差の上限 (`BLOCK_MAE_LIMIT = 30`) を `comparePublicCover` に足した (cover-update のテスト 14 件通過)。**次**: 上限 30 は合成の fixture でしか決めていない。private R2 を読める端末で、採用版と配信版の実の 99 組 (`18-pr-magazine-rewrite` と目視で通した 4 件を含む) に当てて誤って止める組が無いかを確かめ、上限を調整する。誤って止めた場合は目視 (`--reviewed-match`) に落ちる
- **2026-11-30 (a88fb8791)**: 実データ 439 組に当て、ブロック上限だけで止まる組は 0 (note:covers:test 27/27)。残り: 過去に目視した 6 件に束縛の記録が無い。`node .claude/scripts/note/cover-assets.mjs archive --keys prefecture-industry-economy-pack,prefecture-municipal-finance-pack,prefecture-tourism-lodging-pack,prefecture-retail-trade-area-pack` で token を出し、目視後に `--reviewed-match key:token` で再実行する (private R2 と台帳に書く)

### [DATA-WAGE-TEACHER-COVERAGE-01] 賃金構造基本統計の教員年収ランキングが教員全体の約 5% しか映していないことをページに示すか、公開をやめるかを決める
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-08] [領域:サイト]

- **済み (2026-11-14・`a7be3eaaa`)**: オーナー決定 (2026-11-14: 公開は続け、推計の人数と注記を出す。)
- **観測 (2026-11-14)**: CI の作り直し (run 43583339428) は成功したが、手動起動の data-refresh は **main** の定義で動く (`ref: ... || 'main'`) ため、推計の人数の無い旧い定義で作り直されただけだった (値は不変)。 (参照: 0003445758)
- **残り (承認済み・2026-11-14 オーナー「賃金の再取得は進めて」)**: CI でこの 40 指標を取り直し (page-data-batch)、ranking-values・ranking-items を作り直して、人数を取る経路を実データで初めて動かす。観測値 `app/stats` の上書きなので R2 の正本の更新にあたる (`todo-standards.md` §7)。宣言が configHash に効くので、40 指標は再取得の対象になっている。
- **残り**: 再取得した sampleCount から職種別の推計人数を集計し、国勢調査の職業別就業者数 (年と出典をそろえる) との比を表にする。比を見て、職種ごとの扱いをオーナーが決める。本番のランキングページの注記は、R2 の item.json が古いので旧文のまま (再生成の後に新しい注記と人数が出る)。
- **停止条件**: 推計人数が小さいことだけを理由に、他の職種の指標を一括で非公開にしない (職種ごとに比を見てから決める)。
- **完了条件**: 40 指標の比の表がそろい、本番のランキングページに推計の人数と参考値が出ている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 11-14 オーナー「賃金の再取得は進めて」
- **2026-11-30 の確認**: sampleCount を持つ 40 指標のうち 39 件は 11-23 に取り直し済み (公開 R2 の values.json に sampleCount あり)。残る nurse-salary は RANKING-INTEGRITY-VIOLATIONS-1124-01 と同じ data-refresh の 1 回で取り直す (11-30 に起動)

### [SEO-CTR-CANDIDATES-01] 取りこぼしクリックの大きい 7 ページを search-growth に渡し、食い合いの 2 組を先に確かめる
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-07] [期日:2026-12-12] [領域:サイト]

- **GSC案07 / P2（次に着手）**: implementation-neededの8提案と既存7ページを照合し、担当・対象・完了gateを確定する。未実装を公開待ち・承認済みと扱わない。
- **GSC案26 / P2（次に着手・CTR内優先1）**: 道の駅など表示実績のあるページのtitleをpage×queryと実SERPで検討し、1〜2ページから検証する。
- **GSC案27 / P2（次に着手）**: 選んだページの冒頭に答え・対象年・単位を示し、必要な順位表をHTMLで読めるようにする。既存図表との重複は増やさない。
- **GSC案28 / P2（次に着手）**: 公衆電話のrankingを総数・一覧・推移、blogを理由・地域差へ分け、相互リンクする。検索語の重複だけで悪影響を断定しない。
- **GSC案29 / P2（次に着手）**: 国勢調査ハブから40代未婚割合など答えのあるrankingへ案内し、リンク先・表示文言・到達を検証する。
- **GSC案37 / P2（次に着手）**: 実期間・検索語・端末を固定して比較し、類似未変更ページ・順位・季節性・同時変更を併記する。少標本で因果や効果を確定しない。
- **入力**: `GSC-CTR-DECOMPOSE-01` の 2026-10-07 の表と PV 計画 (`PV-PLAN-REVIEW-2026Q4-01`) の CTR 打ち手。
- **済み (〜2026-10-20)**: 食い合いの確認 (公衆電話は食い合いあり・出生率は無し、10-08 の GSC page × query)、公衆電話・出生率の ranking の seoTitle 変更、ブログ 4 本 (公衆電話・道の駅・高校2年男子身長・健康寿命) と第 2 弾 4 本・第 3 弾 4 本の seoTitle 変更は本番反映済み。
- **7 ページの状態 (2026-11-23 確認)**: 公衆電話の ranking は seoTitle を変え、search-growth で承認済み (`ctr-opportunity::/ranking/public-phone-count`、10-19)。出生率の ranking は seoTitle を変えたが、CTR の候補は未承認 (`ctr-opportunity::/ranking/total-fertility-rate`)。ブログの公衆電話・道の駅・高校2年男子身長は seoTitle を変えたが、CTR の候補は 3 件とも未承認 (`ctr-opportunity::/blog/{public-phone-count,roadside-station-count-prefecture-gap,avg-height-high-school-2nd-male}`)。健康寿命のブログは seoTitle を変え、候補の確認はまだ。`/survey/census` は title を変えなかった。代わりに、ハブの読者向けの問いを 40〜44 歳男性の未婚率へ差し替えた (search-growth の台帳 `data/seo/improvement-log.json`・09-13 にデプロイ)。女性の区分は案内の上限 5 件を超えるので足していない。
- **残り (承認)**: ① 未承認の CTR 候補 4 件を、週 2 件・WIP 5 件までの枠で人が承認する (`npm run search-growth:approve -- --candidate <id>`)。11-23 の WIP は 4 件なので、空きは 1 件。承認すると変更日が台帳に入り、完了条件を満たす。③ 出生率の ranking から blog へのリンクは `RELATED-ARTICLES-TIEBREAK-01` で扱う。④ 効果の観測は `SEO-TITLE-CTR-EFFECT-01` (improvement-triage の排他)。⑤ `data/seo/latest-report.json` の pendingPublication は 11-23 時点で 13 件 (すべて `implementation-needed`)。そのうち 4 件 (公衆電話の ranking と blog・道の駅・高校2年身長) は上の 7 ページと同じ URL なので、承認するときに同じ候補として扱い、二重に実装しない。⑥ 7 ページの承認が済んだら、GSC 2026-W41 で順位 4〜15 位・表示 500 以上の 197 本 (`data/gsc/snapshots/2026-W41/pages.csv` を impressions ≥ 500 かつ 4 ≤ position ≤ 15 で抽出) を、表示の多い順に `/search-growth` へ渡す (一括変更はしない)。
- **停止条件**: title の一括置換をしない。食料自給率はデータの年を直す (`DATA-FOOD-SELF-SUFFICIENCY-MAFF-01`) まで title を変えない。
- **完了条件**: 7 ページそれぞれに「変えた / 見送った」と理由が記録され、変えたページの変更日が search-growth の台帳にある。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 本番反映。理由: 作業枠に空き 1 件
- **2026-12-01 オーナー承認**: 未承認の CTR 候補を全部承認する。`ctr-opportunity::/blog/avg-height-high-school-2nd-male` を承認した。残る `ctr-opportunity::/blog/roadside-station-count-prefecture-gap`・`ctr-opportunity::/blog/public-phone-count` は WIP 上限 (5 件) のため通せない。承認済みの施策を measured か dismissed にして空きが出たら、再確認せずにこの 2 件を承認する (週 2 件まで)。出生率の ranking は CTR の候補が台帳に無く、striking-distance の候補が 2026-W43 に承認済み。
- **観測 (2026-12-07・`data/gsc/snapshots/2026-W48/queries.csv` と `pages.csv`、10-30〜11-26)**: 承認済みのブログ 3 本 (中2男子身長・高校2年男子身長・道の駅) の CTR が低い主因は、題名の言葉ではなく検索の意図のずれと読める。県・ランキングの語を含まない「平均身長」の検索語は表示 5,971・クリック 20 (0.33%) で、含む検索語は表示 2,250・クリック 86 (3.8%)。同じ指標のランキング `/ranking/avg-height-high-school-2nd-male` は表示 7,757・クリック 235 (3.0%・順位 5.9) で、ブログ (0.51%) と同じ検索語を取り合っている。10-20 の seoTitle の変更後も、道の駅は 17 から 13 クリック、高校2年男子身長は 37 から 24 クリックで増えていない (W41 と W48 の比較)。**次**: この 3 本に 3 度目の題名の変更はしない。中2男子身長は 11-29 の改稿の 28 日 (12-27 まで) を 12-30 以降に測る。高校2年男子身長と道の駅の候補は 2026-12-07 のオーナー決定で見送りにした (`search-growth:dismiss` 済み・WIP 4 → 2)。空いた枠に入れる候補は 12-12 の週次レビューで選ぶ (queries.csv はサイト全体の集計なので、記事ごとの検索語の割り当ては未確認)。
- **2026-12-01 追記**: 公衆電話・出生率の ranking の承認 2 件は測定して閉じた (効果ラベルなし。数値は台帳の dismissReason)。空きで道の駅のブログを承認した。残る承認は `ctr-opportunity::/blog/public-phone-count` の 1 件で、今週 (W49) は週 2 件の上限に達したので 12-07 以降に承認する (オーナー承認済み・WIP 4/5)。
- **期日の引き直し (2026-12-06)**: 残る承認 1 件 (public-phone-count) は 12-07 以降に通せる。12-12 の週次レビューで承認の有無を見る

### [LIVABLE-COMPOSITE-CHART-DATA-01] 住みやすい県ランキングの総合スコアの図に、1 人当たり県民所得のデータが紐づいている
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-20] [領域:サイト]

- **済み (2026-11-15)**: 本番反映 (#1275) の後、本番の記事で 1〜3 位 (福井 79.9・富山 77.4・島根 72.0) を Googlebot UA で確認した。
- **事象 (2026-10-20 実測)**: `/blog/livable-prefecture-composite-ranking` の図 `data/composite-ranking` は本文では 8 指標の総合スコアを示すのに、R2 の `composite-ranking.json` と `.source.json` は `per-capita-kenmin-shotoku-h27` (1 人当たり県民所得) を指していた。
- **済 (2026-10-23)**: 図を 8 指標の総合スコア (R2 values から再計算・`kind: calculated`) に作り直し、図・data・source.json・本文の 1〜3 位 (福井 79.9・富山 77.4・島根 72.0) を一致させた。quality-gate pass・critic PASS で R2 へ公開済み (記事固有の背景も作成)。
- **残り**: ① 本番への反映はデプロイ待ち (改稿は prerender なので R2 だけでは出ない)。反映後に本番で 1〜3 位を確かめる ② 旧 `radar-comparison.*` は `top3-radar.*` に改名したので R2 に古い 2 ファイルが残る (削除は承認を得て) ③ **決めること**: 「治安」軸の `violent-crime-per-100k` は名前と違って値が粗暴犯の実数 (人口で割っていない)。軸名を「粗暴犯の少なさ」に直し感度分析 (上位 3 県は不変) を本文に足したが、人口当たりに替えるかは未決 (替えると title・seoTitle の 79.9 点が変わる)。指標の名前と値の食い違い自体も直す必要がある。
- **完了条件**: 図・data json・source.json・本文の 1 位〜3 位が一致し、`quality-gate.mjs` が pass。title 変更 (`SEO-CTR-CANDIDATES-01` の候補) とは別に直す。
- **2026-11-30 オーナー判断 (判断表)**: 替える。理由: 値が人口で割っていない実数

### [MANUFACTURING-ZONE-CHART-LINEAGE-01] 製造業の記事の工業地帯の図に元データが無く、京浜工業地帯の 57.7 兆円が公開値から再現できない
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-20] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: estat-muni-industry.yml が R2 に書くかを読む

- **済み (2026-11-14・`c06ffefdd`)**: オーナー決定どおり、副題を「総額王者・愛知58兆円 vs 1人あたり王者・大分」にし、要約図の「効率」を「1人あたり」に直した。 (参照: `fc9ad2b3e`)
- **残り (オーナー決定: CI で取り直して戻す)**: 産業構成比の積み上げ図。元の表 0003448099 (2020 年・工業統計・従業者 4 人以上) は軸が「産業中分類 × 都道府県と年をまとめた軸」の形で、既存の `estat-muni-industry.yml` では取れない。代わりに同じ workflow で 2023 年の表 0004035178 (経済構造実態調査・全事業所・万円。2026-11-10 の run 42777511989 で取得実績あり) から上位 10 県を取れる (記事の年 2023 とも合う)。起動前に、この workflow が R2 に書くか (書くなら区分表で作り直せる生成物か) を確かめる。起動: `gh workflow run estat-muni-industry.yml --ref develop -f stats_data_ids=0004035178 -f areas=23000,22000,27000,14000,28000,11000,12000,08000,24000,40000`。都道府県の行がこの表に入っていることは未確認。取得後: (1) `gh run download <run> -n estat-muni-industry` で取り込む (2) 業種を 7 つと「その他」にまとめて `industry-composition-stacked.json` を作る変換スクリプトを repo に置く (3) source.json に `kind: estat`・statsDataId・年・単位・全事業所を書く (4) 積み上げの型で描く (5) 節を戻し、ほかの図は従業者 4 人以上なのにこの図は全事業所だと「データについて」に書く (6) quality-gate と critic。R2 に残っている参照されない `industry-composition-stacked.svg`・`.source.json` (generatedBy が /tmp) は、この作業で置き換えるか消す。
- **完了条件**: 積み上げ図の data json・source.json・SVG と本文の値が e-Stat の公開値と一致し、quality-gate が pass し、critic が PASS。
- **2026-11-30 の確認**: `estat-muni-industry.yml` は読み取り専用 (R2・git に書かない。ファイル冒頭の注記)。次は `gh workflow run estat-muni-industry.yml --ref develop -f stats_data_ids=0004035178 -f areas=all` で 2023 年の表を取り、ログの値で積み上げ図の入力を確かめる (このセッションでは起動が権限で止まったので未実行)
- **2026-11-30 の取得 (run 46344443644)**: 表 0004035178 (2023 年・万円・20,555 行) は都道府県の行に「製造業計」(industry 00) だけを持ち、業種ごとの県の値が無い。市区町村の行を業種ごとに足すと秘匿の値が抜け、県計の 65〜96% にしかならない (愛知 91.9%・福岡 65.4%)。この表では積み上げ図を公開値と一致させられない。**次**: 都道府県 × 産業中分類の製造品出荷額を持つ別の表 (経済構造実態調査の都道府県編など) を e-Stat で探す。見つからなければ、図を構成比ではなく市区町村の合計の範囲だと明記する形に変えるかを決める

### [CONTENT-FOOD-TRIVIA-01] 検索クリックの 31% を占める食の消費量の雑学で、需要がありまだ無い品目のランキング・ブログを足す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-07] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: うどんの入口リンクの追加

- **前提 (W40 実測)**: クエリが分かるクリックの 31% が食べ物の消費量・特産。2026-10-07 の突き合わせで需要上位 40 品目すべてに公開中のランキングがあり、足りないのはページではなく、**同じ品目の複数ページに表示が割れていること**と分かった。
- **方針**: ② 品目ごとに「入口にするページ」を 1 つ決め、他のページからリンクを集め、title の切り口を分ける ③ 綴り違い・旧 URL のブログ (`/blog/bonito-catch-perfecture`・ranking key と同名の `/blog/fresh-udon-soba-consumption-quantity` など) が表示を受けていれば 301 か canonical で入口へまとめる (`apps/web/src/config/blog-redirects.ts`) ④ 需要上位品目のランキングの title・description を定義を崩さない範囲で検索語に寄せる (例: 清酒に「日本酒」を併記) ⑥ 2025 年報の取り込みは `KAKEI-EXPANSION-02`。新しい品目のページは、需要があってページが無い品目が見つかったときだけ作る。
- **② の入口と足りないリンク (2026-10-08・GSC 28 日)**:
  | 品目 | 入口 | 足りないリンク |
  |---|---|---|
  | うどん | `/ranking/soba-udon-dining-consumption-expenditure` | 入口 → 生うどん数量・干しうどん数量のランキング / 生うどん数量のランキング → 入口と blog / 食文化地図 → 入口 |
  | カツオ | `/blog/bonito-catch-prefecture` | 入口 → かつお購入数量のランキング (本文中の「食べる側」の一文とリンクでつなぐ。図に入れて rankingRefs にしない) / 購入数量のランキング → 入口 |
  | かつお節 | `/ranking/katsuobushi-consumption-quantity` | ランキング → blog `katsuobushi-expenditure-ranking` |
  | ぎょうざ | `/blog/frozen-gyoza-spending-prefecture-gap` | 双方向にある。足さない |
  - ranking の「関連記事」は blog snapshot の `rankingRefs` と相関記事から自動で出る (`RelatedArticlesCard.tsx`)ので、どちらも**記事の書き換えと公開** (contents/blog の送り箱 → publish-blog。オーナー承認) で足す。
- **⑤ ぎょうざの品目**: `gyoza-frozen-consumption-expenditure` (`cdCat01: 010920070`) は「371 ぎょうざ」で、総務省「家計調査 収支項目分類及びその内容例示」2020年改定版により冷凍品は 370 冷凍調理食品へ除外される。metric の subtitle・note は直した (`62a5fe9e1`)。**確認 (2026-11-25)**: blog `frozen-gyoza-spending-prefecture-gap` の公開版はすでに冷凍品の除外を明記し、「冷凍餃子を数える」記述は 0 件。② の `bonito-catch-prefecture` の「食べる側」の節とかつお購入数量へのリンク、`katsuobushi-expenditure-ranking` の rankingRefs も公開版にある。**残り**: ランキングの AI 解説の冷凍の記述を直す。key と slug は URL なので変えない (変えるなら 301 を同時に入れる)。
- **停止条件**: 需要の証拠 (検索表示) が無い品目は作らない。47 都道府県分の薄い記事を一括で作らない。家計調査は県庁所在市の世帯の値であり県全体ではないことを表題と本文で崩さない。
- **完了条件**: 品目の突き合わせ表が残り、追加したページそれぞれの 4 週後の検索表示とクリックが記録されている。

### [KDP-LEDGER-AUTO-01] 認証付き計測で取った KDP の月次レポートを、CI が販売台帳へ自動で記録する
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run products:sales --workspace=@stats47/product-factory -- validate] [起票:2026-10-07] [領域:管理] [待ち:ログイン]
- **2026-12-04 前提の変更**: KDP を外したので、既刊の売上を記録する範囲に絞る。新しい本のための自動化は進めない。

- **済み**: 台帳の証拠に保管庫キー `vault:kdp/monthly/month-<n>` と復号したレポートの stats47 行の内容ハッシュを認め、`collect.mjs` が書籍別の集計を載せ、record job の `summarize.mjs` が同じ書籍・月の行が無いときだけ足す (値の食い違いは上書きせず action_required、明細の無い本を 0 で埋めない。) (参照: `fb6c2b288`)
- **残り**:
  ① KDP の再ログイン (10-31 の取得は `auth_required`)。そのあと CI の KDP 月次取得で台帳に行が自動で増えることを確かめる。
  ② 既読ページ (2026-10-27 オーナー決定): 2026-08〜10 の分を KDP の月次レポートから一度だけ埋め、以降は自動記録に乗せる。実験の台帳の KDP の「既読ページ」指標 (2026-12-03 に KDP を外して削除) (今は `unrecorded`) を台帳から読む形に変える (`KDP-EXPANSION-01` の pilot 判定がこれで判定不能になっている)。
  ③ 月次の対象月が進まない (2026-11-15 観測): 11-08 と 11-14 の取得はどちらも `monthlyPeriod: "2026-09"` で、保管庫キー `kdp/monthly/month-8`・sha256 も同じだった (`data/authenticated/latest.json` の `sources[kdp].quality.salesLedger`)。10 月の月次が KDP 側にまだ無いのか、`.claude/scripts/measurement/kdp-monthly-reports.mjs` が古い月を選んでいるのかは確かめていない。次の土曜の取得の後に `monthlyPeriod` を読み、2026-10 になっていなければ月の選び方をコードで確かめる。
  ④ conflict の原因は直した (2026-11-15・develop): 11-08 と 11-14 の取得が `action_required` になったのは、2026-09 の範囲 (22 冊) に 11-04 発売の `K-S1-13` が混ざって書籍の集合が食い違ったため。`kdp-monthly-reports.mjs` が期間末より後に発売した本を範囲から外すようにし、実台帳の 8 月・9 月の範囲 (各 22 冊) と一致することを確かめた。2026-11-21 の取得で `salesLedger` が conflict でなくなることを読む。`packages/product-factory/src/sales/cli.ts` の `recordKdpCoverage` (古いレポートの補完) は同じ絞り込みを持たないので、補完を使うときは新刊が過去の月に入らないかを確かめる。
- **停止条件**: 生のレポート (全アカウントの行を含む) と個人情報を公開リポジトリに置かない。stats47 の ASIN 以外の行を台帳に入れない (`kdp-reports.mjs` の `kdpAsinMap` と同じ照合を使う)。
- **完了条件**: マージ後の CI の KDP 月次取得のあとに、明細のある本の行が台帳へ自動で増え (明細の無い本は行を作らない)、`products:sales -- validate` が PASS し、週次の KPI ツリーで `paid-purchases` の KDP 分が判定不能でなくなる。
- **観測 (2026-11-16)**: `npm run products:sales --workspace=@stats47/product-factory -- validate` は PASS (2 observations, 2 coverage)。conflict は validate ではなく、11-08・11-14 の CI の KDP 記録段の `action_required` から来ていた (④ の K-S1-13 を 2026-09 の coverage に数えていた件。修正は develop にある)。残りは ③ (月次の対象月が 2026-09 から進まない) と ① の再ログイン。11-21 の取得の `salesLedger` で確かめる。
- **期日の理由 (2026-11-16)**: 実験 EXP-011 (KDP セレクト) はオーナー判断で観測を続け、判定日は 2026-12-05。③ (月次の対象月が 2026-09 から進まない) をそれまでに直さないと、3 冊の 2026-11 の既読ページと販売を読めない。

### [KNOWHOW-PRODUCT-PILOT-01] e-Stat × Claude Code キット (¥1,980) を note で発売し、4 週の実売を確かめる
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-10-07] [領域:商品]

- **2026-12-10 オーナー方針 (手を広げない)**: stats47 の有料の試しはこのキット 1 本に絞る。4 週の判定が出るまで、新しい有料記事・マガジン・面は足さない (`KNOWHOW-SUBSIDY-EVIDENCE-01`・`KNOWHOW-FREE-COURSE-ENTRY-01` もキットの判定のあと)。統計の記事・ランキングは今の自動更新のまま。次の一手は ④'' の Windows での通し → 発売。

- **前提 (実測)**: 支払いの実績は note の通算売上 ¥900 だけで、3 件とも Claude Code を使う実務記事 (¥300×3)。有料マガジンは 公務員×Claude Code (¥1,980) / e-Stat×Claude Code (¥1,480) / D3.js 配色 (¥500)。stats47 の Claude Code 連載は 28 日 25 PV で、集客は note の検索・推薦と外部チャネルに置く。回収経路 3 つの位置づけは事業戦略 §4.6。
- **読者の課題 / HARM**: AI と公的統計を仕事や個人開発に使いたい (A: 技能・仕事の達成)。支払う理由は、調べて試す時間を短くできること。
- **2026-12-04 オーナー決定 (再構成)**: 有料マガジン 3 つ (公務員×Claude Code ¥1,980・e-Stat×Claude Code ¥1,480・D3.js 配色 ¥500) の販売を止め、「e-Stat × Claude Code キット」1 本を本体にする。形はらっこ教材 No.29 (Drive `らっこ_note教材`) と同じ 3 点セット = 30 ページ程度の手順書 + 設定フォルダ ZIP (`CLAUDE.md` に出典必須・取得値以外を書かない規則、`.claude/skills/` に探す・構造を見る・取って CSV にするの 3 本を Node だけで動く単体版で、appId は環境変数、`input/`・`output/`) + コピペ用プロンプト。有料にする理由は API の叩き方ではなく「数字を作らせない設定」。読者は統計を仕事に使う個人 (講座修了者・診断士・コンサル・研究者・記者) とし、商品名から「公務員」を外す。並びは 無料の入口 (既存の無料記事を書き直し、末尾にキットへの 1 行) → キット (単品の有料記事、¥1,980) → 使い道別の単品 (財政指標の同規模比較 2 本・`KNOWHOW-SUBSIDY-EVIDENCE-01`・GIS 再現 ¥2,980×3)。公務員×Claude Code の一般業務記事と D3 配色は新しい形へ移さない。
- **① 確認済み (2026-12-04、note 公式ヘルプ)**: 有料マガジンは削除でなく「新規購入の受け付け停止」(設定 → [新規購入を受け付ける] を OFF、ブラウザのみ) で止める。停止前の購入者は収録記事を読み続けられ、ページは残る (https://www.help-note.com/hc/ja/articles/59285221286169 、更新 2026-11-16)。マガジンを削除しても記事は消えず、購入者は「廃刊・過去購読」から読める (https://www.help-note.com/hc/ja/articles/360011271094 、更新 2026-12-02)。単品で買われた記事を削除しても、購入者は購入した記事・購入履歴・購入メールから読める (https://www.help-note.com/hc/ja/articles/360011270754 、更新 2026-12-01)。未確認: マガジン購入者が、マガジン経由で読んでいた記事を削除された後も読めるか (ヘルプに記載なし。販売実績はマガジン 0 件なので第 1 段の影響は無い想定だが、11/21 以降の販売は 12/5 の週次収集まで不明)。
- **③ 確認済み (2026-12-04、note 公式ヘルプ)**: 有料記事の有料エリアにファイルを添付して販売できる。1 ファイル 50MB まで、上がらない形式は ZIP にする、ダウンロードは公開後に有効になる (https://www.help-note.com/hc/ja/articles/360016349894 、更新 2026-12-02 / https://www.help-note.com/hc/ja/articles/19598976562457 )。未確認: 有料エリアの添付が未購入者から取れないこと (公開時に別アカウントで確かめる)。
- **② 見積もり (2026-12-04)**: 3 本 (`search-estat`・`inspect-estat-meta`・`fetch-estat-data`) は社内の部品に依存していて、そのままは配れない。検索は R2 に置いた自前のカタログ (`catalog.mjs`、`packages/ops`・`config/paths.mjs`・R2 の URL に依存) を引き、取得の部品 `packages/ops/src/estat/catalog-api.mjs` (72 行) は `undici` と appId の解決に依存する。単体版は API の呼び方を写して書き直す: 共通の部品 1 本 (appId を環境変数 `ESTAT_APP_ID` から読む・エラーの STATUS を日本語で返す、約 80 行) + 探す (getStatsList の searchWord、約 60 行) + 構造を見る (getMetaInfo の分類を表で出す、約 80 行) + 取って CSV (getStatsData・NEXT_KEY で続きを取る・コードを名前に置き換える・47 県の欠けを検査、約 120 行) + SKILL.md 3 本。依存は Node 18 以上の標準だけ (fetch が標準で入る。プロキシ対応は外す)。工数は 1 セッション (約 1 日)、上限 1.5 日。上限を超えたら CSV 化を家計調査など多次元の表に広げず、cat01 1 つの表に絞る。
- **④ 設定フォルダ 済み (2026-12-04)**: 原本 `packages/product-factory/kits/estat-claude-code/`、組み立て `node packages/product-factory/scripts/build-estat-kit.mjs --version v1` (ZIP 16.5KB)。別の Claude Code (sonnet・指示なし) に「都道府県別の人口 2020 を多い順に、出典付きで」と頼み、令和 2 年国勢調査 人口等基本集計 (0003445078) を探して取り、東京都 14,047,594・鳥取県 553,407・比 25.38 を並べ替えの道具で出し、出典を付けた。1 回目は速報集計の表を選んで警告もしなかったので、集計名の表示と速報の警告を足した。続き取得 (NEXT_KEY) は 2026-12-05 に 1 回 20 行に縮めた写しで 48 行を取り、1 回取得と同じ CSV になった。未確認: Windows で動くか・買った人の初回の「フォルダを信頼する」確認 (これを通るまで `.claude/settings.json` の許可が効かない。手順書に書く)。
- **④' 手順書 済み (2026-12-04)**: `kits/estat-claude-code/guide.md` (→ `GUIDE.md`、約 2.6 万字・12 章) と `prompts.md` (→ `PROMPTS.md`、頼み方 10 個)。e-Stat の利用ガイド・クレジット表示・利用規約 (出典と「加工して作成」)、Claude Code の公式セットアップを 2026-12-04 に読んで書いた。「島根県の高齢化率の順位」で通し、2024 年の表・8 位・全国 29.3 を参考扱い・加工の表示まで正しく出た。この試運転で直したもの: 並べ替えが全国を 48 番目の地域に数えていた・途中の順位を数えさせていた (`--focus` を追加)・`--pref` が「全国」登録の都道府県表 (人口推計の年次表・国勢調査) を落とす (手順で最初は付けない)。差の暗算は 2026-12-05 に道具で塞いだ: `tools/calc.mjs` (式の計算と、2 つの表を地域ごとに割る `--divide`)・`rank.mjs --focus` が全国との差を出す。病院数 (医療施設調査 0002013829、全国 00100・「青森」) ÷ 人口 (人口推計 0003448232、全国 00000・「青森県」) で 47 県と全国がそろい、島根県 7.00 施設/人口10万人・24 位を道具で出した。テスト `packages/product-factory/tests/estat-kit-tools.test.ts`。
- **次 (実行順)**: ④'' Windows で 1 回通す。手順と合格の条件は `packages/product-factory/kits/estat-claude-code/windows-check.md` (9 項目、Git for Windows なしを優先)。許可設定には PowerShell の道具の規則 `PowerShell(node tools/*)` を足し済み (公式 https://code.claude.com/docs/en/tools-reference の規則の形、2026-12-04)、Windows での効き目は未確認 ⑤ 販売記事の下書き 済み (2026-12-04、台帳 `kit-estat-claude-code`・product-sales・ノウハウ型、本文は private R2。`npm run note:article -- checkout kit-estat-claude-code` で取り出す)。価格は ¥1,980 に確定 (2026-12-04 オーナー決定)。公開前に直すもの: Windows の確認結果の 1 文・無料の入口記事へのリンク (TODO コメント)・添付する ZIP (2026-12-05 に計算の道具入りで組み直し済み、34.3KB。`.local/note-products/estat-claude-code-kit/v1/estat-claude-code-kit-v1.zip`。キットを直したら v1 の folder を消して組み直す)・更新履歴の日付。残り: オーナー承認後にキットを公開し、同じ日に旧マガジン 3 つの販売を止め、`data/note/magazines.json` と記事台帳を直す ⑥ 4 週の閲覧・購入数・売上を販売台帳 (`npm run products:sales --workspace=@stats47/product-factory`) に記録する。
- **売れていない有料記事の削除 (2026-12-04 オーナー指示、売れていない順)**: 済み = 第 1 段 38 本 (公務員×Claude Code 24・D3 配色 6・e-Stat×Claude Code 8。公開 URL の 404 と台帳からの削除を確認)。第 2 段 30 本も済み (2026-12-04。実験に入っていない ¥200 のランキング記事 29 本と ¥500 の家計データ 1 本。10/24〜11/20 の窓で売上 0 を確かめ、12/5 の収集は待たなかった。消した記事も購入者は読み続けられる (note ヘルプ) ため。公開 URL の 404・残す 8 本の 200 と台帳・カバー記録・無料部分の文言ファイル 56 件の削除を確認)。D-geo と家計データセットの 11 本も済み (2026-12-04 オーナー判断「今の戦略では不要」。GIS 再現 ¥2,980×3 を含む D-geo 10 本と家計データセット ¥2,980。売上記録 2025-12〜2026-12-01 で 0 件、10/24〜11/20 の閲覧 0〜16。11 本の 404、無料マガジン koumuin-gis と KML 記事の 200 を確認。有料記事が無くなった Geo 分析を扱えるよう、ライフサイクルの有料面を任意にした (`packages/data-configs/src/geo/content-lifecycle.ts`)。D-geo の未公開下書き 5 本も同日に台帳から外した (本文は R2 に未保存だった)。Geo の有料記事台帳 `data/products/geo-note-products.json` は空で残し、Schema を 0 件可にした)。**カード外し (2026-12-04 済み)**: 削除した 79 本への参照が無料記事 114 本に残っていた (公開 360 本を公開 API で走査。カード 175 枚・文字リンク 2 か所と、その説明段落・手書きの案内)。`update-published-navigation.mjs --slug <key> --repairs-only --remove-note-ids <ID,...> --commit` で 114 本すべてから外した。うち 4 本 (`recovered-n144d350fc14e`・`recovered-n218588ef2f67`・`recovered-n3908e5981967`・`recovered-n391d3ef70d29`) は公開版より古い未公開の下書き (目次の設定・旧 URL・見出しの誤字) があり道具が止めたので、オーナー判断で下書きを公開版と同じ中身に上書きしてから外した (`draft_save` と `draftSavePayload`)。公開 API で削除済み ID の参照 0 件を確認。残り = 第 3 段: データ集 ¥980×12・総合集 ¥2,980・市区町村データ ¥1,980 など (約 17 本) は価格実験の判定 (12/16・12/30・2027/1/5) の後。どの段も消す直前に `data/note/dashboard/` の最新の窓で売上 0 を確かめ、売れた 3 本 (n347f923606f1・nc5a1358141a5・n1e72ba0b4a43) と財政比較 2 本は残す。消したら `data/note/{articles,hashtags,cover-assets}.json` と `cover-records/` から行を消し、`generate-note-catalog.ts --apply`・`npm run note:figures`・`build-product-ledger.mjs`・`npm run content:sync` で派生を作り直す。
- **判定 (提案値)**: 公開から 4 週で購入 3 件以上なら続ける。閲覧 300 以上で購入 0 ならやめる。閲覧 300 未満なら導線を足して 1 回だけ 4 週延ばす。
- **関係 (2026-10-19 追加)**: ② のテーマ選定の入力として、`KNOWHOW-QA-BOARD-01` が公開の質問掲示板から 4 週集めた質問のテーマ別集計 (同じテーマ 3 件以上) を使う。集計が出るまでは売れた系統 (e-Stat × Claude Code) を第一候補のまま保つ。既存の商品を読者ごとの階段 (自治体の財政比較・地図づくり) に並べ、段ごとの導線を測る作業は `NOTE-PRODUCT-LADDER-01` が持つ。
- **関係**: 行政職員向けなら `ADMIN-STAT-PILOT-01` (2026-11-14 廃止) と読者が重なる。聞き取りの場では支払い意思を仮定の質問で聞かず、聞き取り票の Q8（仕事のための自腹購入・組織の購入経路）と Q9（庁内の生成 AI 利用環境）で事実を確かめる。
- **自治体ペルソナ向けの候補（2026-10-17 オーナーと壁打ち）**: (A) 生成 AI × e-Stat で類似団体比較表を作る手順（庁内で許される範囲の AI 利用。売れた唯一の系統と、元自治体職員という信頼を重ねる。既存マガジン「公務員 × Claude Code」¥1,980 の改訂でも出せる）を第一候補とする。(B) 議会答弁・計画の現状分析に使う統計の探し方と出典の書き方（AI を使わない。「e-Stat 7 つの技」の記事は職場からの読者が多く、Teams 経由の共有もある）は、Q9 で庁内の AI 利用ができない人が多い場合の切り替え先にする。(C) 介護保険事業支援計画（第 10 期）の現状分析のデータ集めは、`ADMIN-STAT-PILOT-01` (2026-11-14 廃止) のデータ商品検証へ回し、ノウハウとしては後回しにする。開発者向けの第一候補（e-Stat × Claude Code の初期設定）と並行して出してよい（2026-10-28 に「複数商品を同時に出さない」を廃止。事業戦略 §7）。
- **雑学の読者から拾う導線 (2026-10-07 検討)**: 「サイト管理者が独立して年収1000万円」を入口にする案は採らない (事実でない収益の主張は事業戦略 §8 に当たる)。代わりに計測付きで 1 つずつ試す: (a) 雑学ランキングの末尾に「このランキングの作り方 (Claude Code × e-Stat)」の 1 行 (`nav_click` 4 週) (b) 年収・所得の統計そのものを雑学として出す (c) 運営の収支を実数で公開する連載。
- **停止条件・禁止**: 「稼げる」「収益化できる」を売り文句にしない (stats47 自体の収益実績がまだ無く、証拠のない収益の主張は事業戦略 §8 が広告でも扱わない情報商材と同じになる)。成果として書くのは取得日と取得方法を示せる計測値だけ。note への公開・価格変更はオーナー承認と人手ログインを経てから。
- **テーマ候補 (D) (2026-10-24 オーナーと壁打ち)**: note の有料記事運用の自動化 (Claude Code × Playwright)。e-Stat × Claude Code と並行して出してよい。有料にするのは「公開後も壊さず回す」検査と事故の事例 (投稿の自動化そのものは無料で出回っている)。出せる実数は doboku-note の運用 (原稿 959 本・マガジン 109、配布 PDF 72/72 の貼り直し、2026-10-23 取得) で、売上の多寡を成果として書かない。規約上、高頻度の操作を避ける手順を必ず含め、他人のアカウントで代行する形は採らず買った人が自分の PC で動かす形に限る。入口は kazu-note の無料記事で反応を測ってから有料にするか決める (kazu-note リポ `memos/kazu-note_公務員ノート展開計画.md`)。
- **テーマ候補 (E) (2026-11-11 オーナーと検討)**: 計画書の根拠づくり (創業計画書・持続化補助金の売上の根拠を、家計調査 × e-Stat × Claude Code で作る)。売れた系統を使い道で切り直す。カードは `KNOWHOW-SUBSIDY-EVIDENCE-01`、入口は `KNOWHOW-FREE-COURSE-ENTRY-01`、採否は `SUBSIDY-EVIDENCE-STRATEGY-01`。
- **完了条件**: 1 商品の 4 週の実売 (0 件なら 0 件と、考えられる理由) が台帳にあり、継続・改訂・撤退のどれかをオーナーが決めた。
- **2026-11-30 オーナー判断 (判断表)**: e-Stat × Claude Code の初期設定。理由: 売れたのは環境構築の手順だった

### [BLOG-BG-PIPELINE-CONSOLIDATE-01] ブログ背景の経路を Codex の記事固有背景 1 本にまとめ、背景の不足を push 前に止める
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:node .claude/scripts/blog/quality-gate.mjs <slug>] [起票:2026-10-07] [領域:サイト]

- **済み (2026-11-14・646428e92)**: 背景を選ぶ処理 (git の全面構図背景 > 記事固有背景 > 旧 Codex カタログ > 公開済み AI 背景の再利用) と、背景が無いときの案内文を `apps/web/scripts/lib/blog-background-status.ts` の 1 か所にまとめ、`generate-blog-thumbnails.ts`・`generate-blog-thumbnails-cloud.ts`・`check-blog-background.ts`・`manage-blog-codex-backgrounds.ts`・`lib/blog-ai-background-cache.ts` から呼ぶ形にした。
- **残り**: 未移行の記事を `npm run blog-images:codex -- queue` (Mode B) で git の記事固有背景へ移す。R2 の Gemini 背景が 0 件になったら、Gemini の client (`lib/gemini-image-client.ts`)・cache (`lib/blog-ai-background-cache.ts` の生成経路)・ビジュアルカタログ (`data/blog-ogp-visual-catalog.ts`)・`gemini-image-run.yml` の blog 部分・`config/image-generation-routes.json` の該当 2 行・規約の Gemini の記述を同じ差分で消す。旧 Codex カタログの記事も記事固有背景へ寄せる。
- **止まっている理由**: 画像生成は Codex が要り、クラウド環境では codex MCP が接続できないので、オーナーのローカルで回す必要がある。
- **残り (判断)**: 左側の文字用の余白不足やチャートの描き込みを機械で測る検査を足すかを決める。選択肢は (a) 画像の左 55% の輝度分散や輪郭量を測る検査を `check:blog-images` に足す、(b) 目視のまま据え置く、の 2 つ。現行の全面構図背景 (blog-photo-v2) は画像内に文字を載せないので、推奨は (b) で、旧構図の背景が残る間だけ目視で補う。2026-08-31 に上げた背景に R2 の HEAD メタデータ (`stats47-sha256`) の欠落が他にも無いかは未調査で、R2 の読み取りが要る。
- **完了条件**: `blog-images:codex queue` の targets が 0 で、リポジトリに Gemini の画像生成コードが無い。
- **棚卸し (2026-11-22)**: 公開記事 856 本の背景を R2 の `generation.json` で全件読んだ。Gemini で作った背景は `international-cooperation-volunteer-map` の 1 本だけ (`gemini-2.5-flash-image`・10-30 生成) で、0 件ではないので Gemini の経路は消していない。次は `npm run blog-images:codex -- request-article --slug international-cooperation-volunteer-map` で Codex の背景を作り、再公開して 0 件を確かめてから削除する。
- **2026-11-30 オーナー判断 (判断表)**: 目視のまま。理由: 新しい背景は画像に文字を載せない。見送ったのはこの操作だけで、カードの残りは続く

### [ADMIN-MCP-STATUS-01] 管理画面で、この PC が使う MCP の一覧と接続状況を見られるようにする
タグ: [インフラ・計測] [種類:改善] [実行:windows] [起票:2026-09-28] [領域:管理]

- **済み (2026-11-14・3d25207d3)**: 管理画面 `/ops/mcp` (メニュー「管理」→「MCP の接続状況」) が、`.mcp.json` と `~/.claude.json` の MCP を名前ごとに 1 行にし、用途と使う場所 (正本 `.claude/config/mcp-servers.json`)・有効か (`/mcp` と同じ 有効・承認待ち・拒否・無効 と根拠の key)・認証方式・ヘッダーや環境変数のトークンの有無・有効な HTTP サーバーへの `initialize` の応答コードを表示する。
- **残り**: Mac と Windows で `npm run admin` を起動して `/ops/mcp` を開き、各行の「有効か」と「接続確認」を同じ PC の Claude Code の `/mcp` の表示と見比べる。Windows では `~/.claude.json` の `projects` のキーがリポジトリのパスと一致して local の定義 (`codex`) と `disabledMcpServers` が読めているかも確かめ、食い違いがあれば `apps/admin/lib/server/mcp-status.ts` の `samePath` を直す。
- **残り (判断)**: OAuth で入る HTTP サーバーの「認証済みか」を画面に出すかをオーナーが決める。今は資格情報を送らずに確かめるので、認証済みでも未認証でも HTTP 401 と表示され、`/mcp` の Connected と Needs authentication を区別できない。選択肢は (a) 今のまま 401 を「認証が要る」と表示し、認証済みかは `/mcp` で確かめる、(b) Claude Code の資格情報 (Mac はキーチェーンの項目、ほかは `~/.claude/.credentials.json`) を読んでサーバーごとのトークンの有無を出す、の 2 つ。推奨は (a)。根拠は、(b) は Claude 本体のログイン情報と同じ場所を読むことになり、管理画面の「パスワードを読まない・子プロセスを起動しない」契約 (`apps/admin/tests/unit/read-only-contract.test.ts`) を変える必要があること、および現在この PC の `.mcp.json` と user の定義に OAuth のサーバーが 1 台も無いこと。
- **完了条件**: Windows と Mac で画面を開き、各 MCP の行が実際の `/mcp` の表示と同じ状態を示す。
- **オーナー決定 (2026-11-24)**: 推奨どおり (a) 401 を「認証が要る」と表示し、認証済みかは /mcp で確かめる を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: Mac と Windows で /ops/mcp を開き /mcp の表示と見比べる

### [NOTE-HASHTAG-ROLLOUT-20261003] note公開記事のハッシュタグを承認済みの99個へ置き換える
タグ: [コンテンツ品質] [種類:改善] [実行:別環境] [起票:2026-10-03] [領域:チャネル] [待ち:ログイン]

- **実行できる環境 (2026-11-13 にソースで確認)**: `update-published-hashtags.mjs` は macOS 固定 (`/Users/minamidaisuke` のパス・`/bin/zsh`・`osascript`・Chrome の Profile 5) で、Windows では後片付けとロックが動かない。Mac で実行する。残り 6 件は下書きの扱い (`NOTE-OWNER-ACTIONS-01`) が済んでから流し直す。11-07 の回遊監査では `b-hottest-prefecture` のタグが 62 個 (`hashtags_below_95`) で、これも同じ回に直す。

- **正典**: 記事ごとの承認済みタグは台帳 `note.hashtags` (`data/note/hashtags.json`。全286件)。作成は `propose-note-hashtags.mjs`、反映は `update-published-hashtags.mjs`、検査は `lib/note-hashtags.mjs`。反映済みかどうかは台帳に持たず、毎回 `--audit-only` で note から取り直す。
- **現状 (2026-10-12)**: 承認済みと一致 280/286。残り 6 件はすべて下書きが残って停止 (`draft_blocked`): 有料 2 件 (`paid-n92b846280d1a` は 2026-12-04 に削除、`paid-nfe2c65e669a8` は台帳に無い。対象外) と、無料 4 件 `recovered-n03e45e40d3a7`・`n144d350fc14e`・`n3908e5981967`・`n48dff1df249f`。無料 4 件はエディタがリンクカードの href を旧ブログURLの転送先に書き換えるため本文一致の安全装置で止まる。**リンク先の書き換えを許すかはオーナー判断** (許すなら比較で href の転送先を正規化する)。下書きは note の編集画面で破棄すれば解消する。`a-late-elderly-medical-expense-per-insured` は `--slugs a-late-elderly-medical-expense-per-insured --allow-free-draft` で片付く。
- **実行**: `node .claude/scripts/note/update-published-hashtags.mjs --all --include-paid` (一致する記事は飛ばすので再実行でよい。1 件 約40秒)。Claude デスクトップアプリからは Chrome Profile 5 が macOS のプライバシー保護で読めないので、ログイン済み Playwright プロファイルの Chrome へ `NOTE_BU_CDP` で接続するか、Terminal.app からオーナーが実行する。有料で下書きが残った記事は自動では触らない。
- **停止条件**: 3 件連続の失敗、本文・価格・有料/試し読み境界の変化、更新後のタグ集合が承認済みと一致しない場合はその記事で止まる。note は大文字小文字を既存タグに合わせて書き換え、ギリシャ文字などは黙って落とす (検査で除外済み)。
- **完了条件**: `--audit-only` で 286 件すべてが compliant。

### [AI-CONTENT-NATIONAL-AVERAGE-WORDING-01] 公開済みの AI 解説の「全国平均」を「47都道府県の単純平均」に直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-09-28] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 公開の run の残量の確認

- **次**: 「全国平均」を機械置換できる文脈 (値の直前) だけを置換し、`audit-ai-content.mjs` を通して outbox から 35 件ずつ公開する
  (2026-09-27 の年表記是正と同じ手順)。言い換えで文が崩れる文脈は再生成キューに回す。
- **完了条件**: 公開中の ai-content の本文に「全国平均」が 0 件 (公表の全国値を使う指標を除く)。
- **実測 (2026-11-23)**: R2 の `app/ranking/<key>/ai-content.json` を全件読んだ。公開中の 2,167 件のうち 2,163 件に「全国平均」があり、合計 103,089 回 (多いものは 1 件に 100 回超。県別解説の文に出る)。生成の側は 2026-09-27 から、公表の全国値があれば「全国値」、無ければ「47都道府県の単純平均」と呼ぶ (`ranking-content-prompt.ts` の `averageLabel`・`build-input.ts` の `resolveNationalFigure`)。残っているのはそれより前の公開分。
- **進行中 (2026-11-23・オーナー判断「機械置換で出し直す」)**: 10-10 より前の生成は常に都道府県の単純平均を「全国平均」と呼んでいたので、置き換え先は県別解説の件数から「N都道府県の単純平均」(47 県は 2,103 件、ほかは値のある県の数) にした。10-10 以降の生成 2 件は同じファイルの呼び名に合わせた。古い生成の「全国値」は分布や合計の意味で出るので呼び名に流用しない。置換は 103,089 か所で、置換後の「全国平均」は 0。ゲート (`audit-ai-content.mjs --file`) は 2,145 件が通り、18 件は置換の前から止まっていた (下) ので外した。2,145 件を送り箱に置いて push し (`3b26e2f3d`)、publish-ai-content を 1 本ずつ起動して 40 件ずつ公開している。
- **置換の前から止まっている 18 件 (作り直しが要る)**: `freelance-count`・`non-regular-employment-rate`・`convenience-store-sales`・`gini-coefficient-disposable-income`・`treatment-rate-mental-disorder-inpatient`・`treatment-rate-asthma-outpatient`・`vacant-housing-rate`・`telework-rate`・`convenience-store-count-commercial`・`municipal-general-administration-staff`・`designated-difficult-disease`・`fiscal-strength-index-prefecture`・`actual-income-worker-households-per-month`・`treatment-rate-schizophrenia-inpatient`・`physical-therapist-annual-income`・`dairy-cattle-count`・`wooden-housing-ratio`・`doctor-annual-income`。多くは観測値の更新で県別解説の順位・値が合わない (`pref-data-mismatch`)。
- **完了条件の確認**: 送り箱が空になった後、R2 の ai-content を全件読み、「全国平均」が 18 件の分だけになっていることを確かめる。
- **済み (2026-11-23)**: 2,145 件を publish-ai-content で 54 回に分けて公開し終えた。R2 の 2,167 件を読み直すと、「全国平均」が残るのは置換の前から止まっていた 18 件だけ。残りはこの 18 件を作り直すこと (観測値の更新で県別解説が合わないので、置換ではなく作り直しの経路で直す)。
- **進捗 (2026-11-25・bdbc1cf24)**: 置換できる文脈の判定と公開 R2 を数える dry-run を足した。R2 の 2,169 件で「全国平均」が残るのは 18 件、うち置換できる 17・作り直しが要る 1 (`wooden-housing-ratio`)。置換後の 17 件のうち 16 件は `audit-ai-content.mjs` を通り、1 件は置換前から落ちる。次: 16 件を送り箱に出して publish-ai-content で公開 (2026-11-23 のオーナー判断「機械置換で出し直す」の範囲)、残り 2 件を作り直しの経路へ。
- **残量 (2026-11-30・公開 R2 の ai-content.json を isActive 3,090 指標ぶん読んだ。取れた 2,158 件)**: 「全国平均」を含むのは 21 件・968 回 (11-23 の 2,163 件から減少)。うち 18 件は上の作り直しが要る 18 件と同じ。残り 3 件 (general-hospital-count・pork-consumption-quantity・young-population-ratio) は 11-27〜28 の Gemini の日次生成で、県別解説の文に 1 回ずつ出た。生成の指示は averageLabel を使うが、公開前の監査 `auditRow` がこの語を見ていないので通った (監査に検査を足す作業を 11-30 に着手)
- **2026-11-30 の是正 (4c0b04dbe)**: 公開前の監査 `auditRow` に blocker `national-average-wording` を足した。values.json に全国の行 (00000) が無い指標で、公表値を指さない「全国平均」があれば止める (`national-average-wording.mjs` の判定を流用。ops の ai-content テスト 44 件通過)。新しい生成は通らなくなる。公開 R2 の残りは 21 件 (置換できる 20・作り直しが要る 1 = wooden-housing-ratio。`audit-national-average-wording.mjs --json` の 11-30 の実測)。**次**: 置換できる 20 件を機械置換して監査を通し、outbox から公開する
- **2026-12-03 (d8b9ed440)**: 新しく生成する解説では、監査の前に「全国平均」を呼び名へ置き換えるようにした。日次の生成がこの監査で落ち続けていたため。
- **2026-11-30 (3def66177)**: 置換できる 20 件のうち公開ゲートを通った 4 件を送り箱へ置いた (公開は develop の push)。残り 17 件は作り直し: actual-income-worker-households-per-month・convenience-store-count-commercial・convenience-store-sales・dairy-cattle-count・doctor-annual-income・fiscal-strength-index-prefecture・freelance-count・gini-coefficient-disposable-income・municipal-general-administration-staff・non-regular-employment-rate・physical-therapist-annual-income・telework-rate・treatment-rate-asthma-outpatient・treatment-rate-mental-disorder-inpatient・treatment-rate-schizophrenia-inpatient・vacant-housing-rate・wooden-housing-ratio

### [BLOG-SVG-LINEAGE-RESTORE-01] ブログSVG系譜キューの継続消化

タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-07-22] [進行中] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: Survey Taxonomy の blog coverage 95.73% の原因の確認

- **経過記録の整理 (2026-10-25)**: 2026-09 以前の経過と完了済みの記録を削除した。削除前の全文は `git log -p -- .claude/todo/backlog.md` で辿れる。

- **owner**: Claude Code
- **現況**: 全`article.md`参照から期待asset集合を作る公開契約監査へ拡張済み。公開434記事・本文参照
  1,091 assetで `pork-consumption-expenditure/data/pork-expenditure-ranking.svg` だけが404。SVGは既存JSON/sourceから
  ローカル再生成済みで、公開gateもdata refresh / blog publish / 週次へ配線済み。R2全量pullのdry-runは
  `app/blog` 8,913 files（local差分8,526）を確認したが、read-only取得の承認前なので実pullしていない。
- **次**: 構造error 98記事を優先し、小バッチで処理する。R2由来、算式、年、metric keyを復元できない図は
  推測で再生成しない。公開参照asset契約と内容品質gateを各バッチ後に再実行する。
- **完了条件**: 全公開記事の参照assetが200、must-fix 0、公開gate greenとなり、source lineage不明の図は削除または明示的に保留される。
- **正典**: `.claude/rules/blog-data-schema.md`
- **観測 (2026-11-14・develop の CI が落ちる)**: Develop Quality Gate の Catalog Gates (preflight:pr) で「Survey Taxonomy」が `✗ blog coverage 95.73% < 100%` で落ちる (run 43558460412 の a043f19d0 ほか、今日の 8a7e58804・0c08944be でも同じ)。

### [STATE-R2-MIGRATION-01] 日次観測 state の残り 4 domain を R2 `state/` へ移す (psi → cloudflare → url-inspection → search-growth)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:git log --since=4.weeks --name-only -- .claude/state/metrics | sort -u | wc -l が 230 未満、かつ curl -sI https://storage.stats47.jp/state/psi/index.json が 200] [起票:2026-09-14] [期日:2026-12-12] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: cloudflare の日次の書き戻しを R2 へ移す

- **済み (2026-11-14・eba441a8c)**: psi の生 JSON を R2 state/psi/ へ出す実装を入れた。
- **残り (確認)**: develop から main へ反映した後に、fetch-metrics-weekly.yml の psi job (土曜 01:00 JST、または workflow_dispatch の only=psi) を 1 回動かす。そのうえで curl -sI https://storage.stats47.jp/state/psi/index.json が 200 を返し、npm run state:pull -- psi --latest で data/psi/live/latest.json が取れることを確かめる。反映は金曜の夜を避ける。develop だけが先に新しくなると、main の古い定義が prune --scope psi を呼んで step が落ちるためである。
- **残り (cloudflare)**: cloudflare-usage-daily.yml は今も毎日 data/cloudflare を commit-back しており、日次の commit-back が残る唯一の domain である。snapshots/<date>.json は state-publish.mjs で state/cloudflare/snapshots/ へ出す。history.csv と LATEST.md の再生成は週次の fetch-metrics-weekly.yml へ移し、state:pull -- cloudflare/snapshots の後で digest する形にする。読み手は update-digest・monthly-snapshot・search-growth sources で、閾値アラートは CI 内の生 JSON を読む経路のまま保つ。移行後に RETENTION_POLICIES の cloudflare を消す。
- **残り (url-inspection)**: fetch-metrics-weekly.yml の url-inspection job (現在は週次) の data/gsc/url-inspection/<date>.csv を state/gsc/url-inspection/ へ出す。読み手は build-coverage-queue.mjs --sync-inspection・audit-operations-cycle・auto-resubmit・submit-cities-indexing・search-growth sources で、移行後に RETENTION_POLICIES の gsc を消す。
- **残り (search-growth)**: search-growth-weekly.yml の latest.json と live/ を state/search-growth/ へ出す。
- **残り (判断)**: カードの検証コマンドは .claude/state/metrics を数えているが、日次の記録は data/ へ移ったため今は常に通る。推奨は、検証を `git log --since=4.weeks --oneline -- data/cloudflare/snapshots data/gsc/url-inspection data/psi | grep -c 'daily'` が 0 になることに置き換える案である。根拠は、psi と url-inspection は 2026-10-26 から週次になり、日次の commit-back を出しているのは今は cloudflare-usage-daily.yml だけだからである。
- **追補 (2026-11-14)**: `fetch-metrics-weekly.yml` の psi job は「📤 Publish to develop branch」が失敗すると後続の [PSI Alert] の起票 step が飛ばされる並びになっていて、commit-back の失敗が閾値アラートを止めうる。psi-alert ラベルの説明文が「PSI 日次計測の閾値違反」のままで、2026-10-26 からの週次化と食い違う。
- **完了条件**: 4 domain とも生 snapshot の commit-back が消え、`npm run state:pull -- <domain>` が 4 domain で動き、各 domain の index.json が公開 URL で 200 を返す。
- **追記 (2026-11-16)**: psi の週次 snapshot は `PSI_API_KEY` が未設定で取れていない (W45 のレビューの申し送りで、受け皿のカードが無かった)。psi の domain を閉じる前に、キーの登録先 (CI の secret) と取得が通ることを確かめる。
- **進捗 (2026-11-25・998f3f74b)**: `state-publish.mjs` と `state:pull` は domain を列挙しない作りで、`cloudflare/snapshots` はコードの変更なしに動くことをテストで固定した。残り (cloudflare): `cloudflare-usage-daily.yml` に prepare → `diff-push-r2.ts --prefix "state/cloudflare/snapshots/"` → verify を入れて `git add` を history.csv と LATEST.md に絞る、`prune-state-snapshots` の cloudflare を消す、`config/datasets.mjs` の行を `live/` と `r2State` に直す、`r2-key-classes.ts` に行を足す、digest の読み先を直す。url-inspection・search-growth は未着手。

### [STATE-R2-LIFECYCLE-01] R2 `state/` prefix の object lifecycle rule (400 日) をオーナーが設定する

タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:Cloudflare ダッシュボード R2 → stats47 → Settings → Object lifecycle rules に prefix state/ の 400 日ルールがある] [起票:2026-09-14] [期日:2026-12-12] [領域:管理] [待ち:ログイン]

- **owner**: オーナー
- **何を**: Cloudflare ダッシュボード → R2 → `stats47` → Settings → Object lifecycle rules → Add rule:
  prefix `state/`、Delete uploaded objects after 400 days。コード変更なし。
- **なぜ**: `state/` は CI が日次・週次で書き続ける生 snapshot の置き場で、他の prefix と違い GC を
  `r2-retention.ts` の allowlist で運用しない (正典 `r2-storage-design.md` 「削除ポリシー」)。
  ルールが無いと 32GB (2026-09-12) の R2 に上乗せで増え続ける。
- **停止条件**: prefix を `state/` 以外に広げない (`app/` `gis/` は PROTECTED)。
- **期日の引き直し (2026-11-24)**: オーナー作業で未着手 (2026-11-24 確認)。週次レビューの承認待ちの一覧に載せる
- **期日の引き直し (2026-12-06)**: オーナー作業で未着手。12-12 の週次レビューの承認待ちの一覧に載せる

### [CONFIG-SECRET-CLAUDE-JSON-01] `~/.claude.json` の github MCP に残る平文 PAT を退避する (gh CLI のプロキシ認証が前提)

タグ: [インフラ・計測] [種類:改善] [実行:ユーザー] [検証:node -e "const j=require(require('os').homedir()+'/.claude.json');console.log(Object.keys(j.mcpServers.github?.env||{}))" が [] を返す] [起票:2026-09-14] [期日:2026-12-12] [領域:管理] [待ち:ログイン]

- **owner**: オーナー
- **現状 (2026-09-14)**: Codex 側 (`~/.codex/config.toml`) の PAT は削除・github MCP を無効化済み。Claude 側
  (`~/.claude.json` user スコープ) の github MCP は `GITHUB_PERSONAL_ACCESS_TOKEN` を平文で持つが、会社 PC では
  `gh` CLI が「Proxy Authentication Required」で使えないため、この MCP が唯一の GitHub API 経路として残している。
- **次**: ① 会社 PC で `gh auth login` を通す (プロキシ設定 `HTTPS_PROXY` + `gh config set http_unix_socket` 等を
  試す)。② 通ったら `claude mcp remove -s user github` し、`~/dotfiles/bin/mcp-user.{ps1,zsh}` の集合と一致させる。
  ③ 平文で置かれていた PAT は GitHub 側で revoke して発行し直す。
- **停止条件**: gh が通る前に MCP を消さない (GitHub Issues / PR 操作が会社 PC で不能になる)。
- **2026-10-09 確認**: この Mac では検証コマンドが `[]` を返し、平文 PAT は残っていない。残りは会社 PC での同じ確認と、GitHub 側での古い PAT の revoke。
- **期日の引き直し (2026-11-24)**: オーナー作業で未着手 (2026-11-24 確認)。週次レビューの承認待ちの一覧に載せる
- **期日の引き直し (2026-12-06)**: オーナー作業で未着手 (会社 PC の確認と古い PAT の revoke)。12-12 の週次レビューの承認待ちの一覧に載せる

### [RANKING-FIRST-VIEW-RELEASE-01] ランキングページを「最初の画面で答えを出す」形に改修し、既存 3 件とまとめて 1 回のリリースで測る
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: RANKING-MAP-TABLE-CARD-01

- **済み (2026-10-10)**: 指標SSOT・表示契約と最初の画面の要約UI (上位3件/最下位・単純平均線・推移) は本番確認済み ([PR #1116](https://github.com/uruhayato373/stats47/pull/1116)・[PR #1118](https://github.com/uruhayato373/stats47/pull/1118)、390/768/1440px の 17 ケースで 200・JSエラー0・横overflow0)。
- **本カードで残る範囲**: 以下の地図/表統合・出典整理等と公開後の回遊/アクセス計測。SSOT・要約UI反映だけで完了扱いにしない。アクセス改善の効果は未計測。
- **結論 (2026-09-25 オーナー合意)**: UI はランキングページを最優先にする (PV・検索クリックの最大の面)。
- **範囲 (1 回のリリースにまとめる)**: ① 最初の画面に「1 位・最下位・値・年・単位」の要約 (済) ② `RANKING-MAP-TABLE-CARD-01` (地図と表を 1 枚に) ③ `RANKING-PAGE-STRUCTURE-01` (補足文・出典・関連一覧の整理) ④ `RANKING-SOURCE-TRIPLE-01` (出典 3 か所。推奨: 見出し直下の 1 行とページ末尾の詳細の 2 か所にし、サイドバーから外す)。同じページに変更を小分けに重ねると効果を分離できない (事業戦略 §7) ので 1 回で出す。データのページの最大幅 (`LAYOUT-MAX-WIDTH-DECISION-01`) はデスクトップ幅を見てこの中で判断する。
- **守ること**: スマホの LCP を悪化させない (`PERF-RANKING-LCP-03`)。データの年は `DATA-QUALITY-LOOP-01` の基準 3 (調査終了の明示) と整合させる。
- **測り方**: 基準値はランキングの 1 人あたり PV 2.00・ランキング→他ページの遷移 (`internal-transitions.csv`)。目標値は `NAV-CLICK-COVERAGE-01` で部品別のクリックが取れてから決める。
- **完了条件**: 4 項目が 1 回のリリースで本番に出て、390 / 768 / 1440px の撮影で最初の画面に要約が見え、LCP が悪化していない。
- **全面点検で追加した範囲 (2026-09-25 `UI-FULL-SWEEP-01`)**:
  - 高: 1 年だけの `/ranking/junior-high-club-per100-swimming` の見出しに種目 (水泳部) が無い。
  - 高: `/ranking/natto-consumption-expenditure` (世帯あたり) に人口・面積あたりの計算方法の切替が出る。県庁所在市の値なのに表・上位 3 県で県名で出る。
  - 中: 「全国平均」が 47 都道府県の単純平均で、公式の全国値と誤解させる (`DATA-VALUE-ERRORS-01` でも扱う)。
  - 中: 東京だけが濃く他県がほぼ同じ色になる線形の配色 (`/ranking/total-population`)。推移の無い指標で「推移データなし」だけの大きな枠。
  - 中: 1440px の右レールで指標名が括弧の途中で切れ、同名に見える行を区別できない。
  - 低: 出典の下に単独の「総数」ラベル / 同率で 47 位が無い理由が出ない / 長い指標名がパンくずで 2 行になる。
- **相乗りした修正の本番確認 (2026-09-25 時点の記録)**: `/themes/population-dynamics?pref=13000` で `performance.getEntriesByType('resource')` の POST が 2〜3 件・グラフが 3 秒以内に描かれること (`THEME-CHART-LOAD-LATENCY-01`)。県データブックはデプロイ後に `sync-snapshots` で `app/areas/<code>/databook.json` を作り直す (`AREA-DATABOOK-LABEL-INTEGRITY-01`)。
- **統合 (2026-10-26 オーナー判断): `RANKING-MAP-TABLE-CARD-01`** ランキングの地図と表を 1 枚のカードにし (1280px 以上は横並び・それ未満はタブ)、年と計算方法の切り替えをカードの見出しに集約する
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 35 行のうち 30 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[RANKING-MAP-TABLE-CARD-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次 (実行順)**:
  - **停止条件・禁止**: `forceMount` を外さない (表が HTML から消えると検索に影響する)。h1 を DOM の先頭から動かさない。
  - **完了条件**: localhost の 390/768/1024/1280/1440/1920px で、地図と表が 1 枚のカードに入り、1280px 以上は横並びで表の 4 列が
- **統合 (2026-10-26 オーナー判断): `RANKING-PAGE-STRUCTURE-01`** ランキングページの補足文・出典・関連リストの置き方を整理し、重複と冗長を減らす
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 59 行のうち 53 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[RANKING-PAGE-STRUCTURE-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次の画面検討 (未採択・2026-10-08)**: ランキング・ブログ・テーマ・エリア・Geo のページ ID・タグ等のマスタ・ID 間の関係を `data/` で一元把握できる設計を先に具体化する。既存の関連付け SSOT と照合し、二重 SSOT を作らないことを検討する。その設計を踏まえ、関連記事を PC は右レール先頭・スマホは地図/順位表直後へ置く案を画面で比較し、採否を決める。
  - **次 (実行順)**:
  - **停止条件**: 関連リストや出典調査のカードを消す前に、クリックの計測値 (`rail_click` / `nav_click`、出典調査のカードは
  - **完了条件**: 補足文・注記・出典がカードに入り、補足と注記が 1 か所にまとまっている / 関連リストが 2 つ以下 / `DataUsageCard` が

### [CHART-AXIS-READABILITY-01] グラフの軸・凡例・ラベルがスマホで読めない、欠ける、単位が無い
タグ: [UI・UX] [種類:不具合] [実行:対話] [起票:2026-09-25] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: chord・treemap の文字の下限を上げる

- **済み (2026-11-14・`db9c7ae94`)**: オーナー決定 (2026-11-14、画像は 1 つの型を 4 媒体で共通に使い、その共通化を保つ) に従い、型の文字の下限を 30 にした (正本 `chart-theme.ts` の `TEMPLATE_MIN_FONT_SIZE`、検査 `svg-lint.mjs` の `findTemplateFontFloorDefects`、規約 `chart-image-copy.md`)。
- **オーナー決定 (2026-11-14)**: ブログの図は、スマホでは指で広げて拡大して読む前提にする (サイトは拡大を禁止していない: viewport は `width=device-width, initial-scale=1` だけ)。型の文字の下限は 30 のままにし、本番のブログの図の幅 (375px の画面で 325px・390px で 340px) で画面上 9.0〜9.4px になることは許容する。
- **残り**: chord (23)・treemap (18〜22)・ファイル見本 (22・26)・構成比のヒートマップ (24〜28) の型を下限まで上げる。ほかの記事の図を新しい型で描き直して再公開する。R2 private の型の見本画像の作り直し (R2 への書き込み)。`BarChart`・`ColumnChart`・`DivergingBarChart`・`PyramidChart`・`RadarChart`・`BoxplotChart` を使うページを特定し、375px で 10px 以上・縦軸に単位があるかを測る (測った 6 ページには無かった)。描き直しの後に R2 の SVG の `svg-title` が指標名になっているかを確かめる (Kindle の `figure-corrections.ts` のエントリを消す合図)。図を型で描き直しても、data の `chartType` (月別のビールの図は "line" のまま) と source.json の `unit` が書き戻されず、台帳と図が食い違う。
- **完了条件**: 上の 4 つの型の文字が下限 (30) 以上。D3 の残りの部品を使うページが 375px で 10px 以上・縦軸に単位がある。
- **棚卸し (2026-11-24)**: 文字の下限を上げる 4 つの型 (chord・treemap・file-preview・composition) は `apps/admin/lib` にある。
- **棚卸し (2026-11-25)**: 文字の下限を上げる 4 型 (`template-chord.ts` など) は `apps/admin/lib` にある。`BarChart`・`DivergingBarChart`・`PyramidChart`・`RadarChart` は `apps/web/src/components/stat-charts/components/charts/*` のラッパー経由で使われ、`ColumnChart`・`BoxplotChart` は apps/web 内に参照が見つからなかった。375px での測定は dev server が要る。
- **2026-11-30 の 1 段 (b5121b752)**: 関係図 (`apps/admin/lib/template-chord.ts`) の県名を 23→30px、面積図 (`template-composition-treemap.ts`) の名前を 22→30px・割合を 18→30px にし、型の下限 `TEMPLATE_MIN_FONT_SIZE` (30) を使うようにした。県名どうしが触れないよう間隔を 3.4°→4.5° に広げた (下限を下回ると落ちるテスト・vitest 29 件・admin の型検査が通過)。**次**: 残りの型 (ファイルの見本 22/26・構成のヒートマップ 24〜28) を下限へ上げる。この 2 型を使う公開済みの図は git の台帳から辿れないので、R2 の SVG の `data-image-template` を読んで数えてから描き直す

### [UNIT-NOTATION-FORMAT-01] 単位と数値の表記がページごとに不揃い
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:サイト] [待ち:判断]

- **済み (2026-11-14・ea02c74f4)**: 文章の中の単位 (FAQ・ランキングの注記・市区町村ランキングの解説・記事カードの題と説明・ブログ記事の題と本文) を、表示時に `normalizeUnitsInText` で表と同じ半角にそろえた。
- **残り (観測)**: 本番へ反映した後の最初の週次 page-quality で `unit_symbol_mixing` が 0 ページかを確かめる。残っていれば `ui_findings` の場所から描画元を特定して `normalizeUnitsInText` か `formatUnitForDisplay` に通す。
- **残り (実装)**: テーマのページ (`/themes/*` と `/areas/<県>/<テーマ>`) の数値タイル・表・章の答え・Q&A が「113,685,917百万円」「36,624,970人泊」と書く。`MetricKpi` (`apps/web/src/features/theme-dashboard/components/metric-kpi.ts`) に `resolveRankingValueDisplay` の結果を 1 回だけ持たせ、`MetricStatTile`・`metric-table-rows.tsx`・`section-answer.ts`・`area-theme-highlights.ts`・`theme-seo.ts` の 5 か所が同じ単位・倍率・小数桁で書く。同じ指標の推移の図の軸 (県のページで「千円」のまま) も同じ単位にそろえる。
- **残り (承認)**: AI 解説と FAQ を生成し直して R2 へ反映する。生成処理は半角で書くように直してあるので、対象の指標を決めて `generate-parallel.ts` (LLM の author + critic) の経路で作り直す (定型文の経路は 2026-12-03 に削除)。R2 への書き込みはオーナーの承認後に行う。
- **残り (判断)**: 指標の定義の `seoTitle`・`seoDescription` は 322 指標が「1位北海道（46％）」と全角で書いていて、検索結果とタブの題に出る。選択肢は、(a) そのままにする、(b) `generate-meta-data.ts` で表示時に半角へそろえる (1 行。322 ページの題が 1 回変わり、週次の `title_changed` が出る)、(c) 定義を書き換えて R2 の item.json を更新する。推奨は (b) で、根拠は原稿と R2 を書き換えないこれまでの方針と同じ形で済み、画面の表記と題がそろうこと。検索結果に出る文字が変わるので、題の効果を測っている施策があればその判定の後にする。
- **残り (判断)**: 指標の題「可住地面積１km2当たり人口密度」「総面積1km2当たり」は全角の数字と上付きでない指数のまま、関連ランキング・相関の表・一覧に出る。題は検索の入口でもあるので、定義 (`data/metrics/*.ts` の title) を「1km²当たり」に直すか、表示時だけ直すかを決める。推奨は定義を直すことで、根拠は題を描く場所が多く表示時の整形では漏れが出ること。
- **完了条件**: 週次 page-quality の %/％ 混在が 0 ページ。テーマのページの代表 (`/themes/local-economy`・`/areas/13000/economy`・`/areas/01000/tourism`) で 7 桁以上の値が画面に出ない。値の換算は表示だけで、配信値は変えない。
- **観測 (2026-11-14)**: 県のページの「1人当たり県民所得の推移」で、縦軸の頭が「千円」なのに目盛りも「5.8千」と書き、単位が二重になっている (`/areas/13000`)。
- **進捗 (2026-11-24・c6b3823d2)**: テーマのページの説明文・Q&A・推移の値を、新しい `resolveMetricValueDisplay` で数値タイルと同じ表示単位にそろえた (テーマのテスト 467 件通過)。数値タイル・表・章の答えは対応済みだった。推移のツールチップの見た目は未確認。残りは AI 解説の作り直し (承認待ち) と seoTitle の扱い (判断待ち)。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: (b)。外へ出るもの: 本番反映。理由: 原稿と R2 を書き換えない方針と同じ形
- **統合 (2026-11-30・SEO-META-FROM-VALUES-01)**: ランキングの題・説明の粗い単位 (酒類「21.65l」・物価地域差指数「104.2(全国=100)」・「0.66人口千対」など) も、(b) の表示時の整形 (formatUnitForDisplay) で直す
- **(SEO-META-FROM-VALUES-01) 2026-11-30 オーナー判断 (判断表)**: 表示時の整形で直す。理由: UNIT-NOTATION-FORMAT-01 の (b) と同じ

### [SURVEY-PAGES-01] 統計調査のページで、調査と関係のない指標が並び、最新年が誤って見える
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-09-25] [領域:データ]

- **済み (2026-11-14・7d417cfbc)**: 調査のページへ並べる指標を、指標計算式の分子の原典の調査だけにした (分母の人口・面積の調査へは紐付けない。)
- **残り 1 (オーナー判断)**: 分子の原典が調査マスタに無い公開中の 17 指標は、全原典での紐付けを残している (一覧は `packages/ranking/src/builders/__tests__/build-ranking-item-from-metric.test.ts` の `ALL_SOURCES_FALLBACK_KEYS`)。このうち 12 指標 (消防年報 5・救急・救助の現況 2・都道府県別の認定こども園の数の推移 1・事業年報 1・公害苦情調査結果報告書 1・通信量からみた我が国の音声通信利用状況 1・旅券統計 1) が `/survey/census` に並んだままである。原典を調査マスタ (`surveys.master`) と対応表 (`surveys.source-names`) へ登録して新しい調査ページを作るか、未分類にして `.claude/config/survey-taxonomy-ratchet.json` の公開中の解決件数 2508 と網羅率 100% を対象キー付きで訂正するかを決める。残り 5 指標 (公立学校のプール・体育館設置率) は原典「公共施設状況調」を既存の `public-facilities-status-survey` へ結ぶ対応表の追記で解ける見込みで、同じ調査であることを e-Stat で確かめてから足す。
- **残り 2 (本番の確認)**: このコミットをデプロイした後、本番の `/survey/census` で件数と一覧を確かめる (デプロイが指標の metadata と `app/survey/<id>/items.json` を生成し直して送る)。
- **残り (追補・2026-11-14)**: 国勢調査以外の毎年でない調査 (住宅・土地統計調査・経済センサス活動調査など) の編集情報に `surveyCycle` が無く、見出しの最新年が掲載データの最新年のままである。`apps/web/src/app/survey/[surveyKey]/page.tsx` の `parseLatestYear` は年が読めないとき固定値 '2024' を返し、その年で観測値を読みにいく。調査ページの関連テーマは全原典で解くので、分母の調査だけで結ばれたテーマが残りうる。`.github/scripts/metric-release-paths.mjs` の survey の種類が `overlay: false` で、手元で生成した `app/survey/<id>/items.json` を `r2-overlay-server.mjs` で重ねられない。`data/metrics/road-length-per-km2.ts` の unit が km のままである。
- **完了条件**: 本番の `/survey/census` の一覧に、分子の原典が国勢調査でない指標 (消防ポンプ自動車等現有数・携帯電話契約数・一般旅券発行件数など) が 1 件も無く、`ALL_SOURCES_FALLBACK_KEYS` が空になっている。見出しの最新年は取り込み済みの国勢調査の最新回 (現在は 2025 年) を表示している。
- **進捗 (2026-11-24・51dd391b1)**: 調査のページで年が読めない指標に固定の 2024 年を当てないようにした (年の列は「—」、代表カードから外す)。残り: ① 公共施設状況調の 5 指標の対応表の追記は、packages/data-configs の生成物の作り直しと `survey-master-consistency.test` の上限 (55→54) の更新を同じ差分で行う ② `apps/web/src/app/category/[categoryKey]/page.tsx` の parseLatestYear にも固定の 2024 の戻り値が残っている ③ 17 指標の扱いは判断待ち。
- **2026-11-30 オーナー判断 (判断表)**: 未分類にして基準を直す。理由: 12 指標が国勢調査のページに並んだまま
- **残り (追補・2026-12-12)**: 調査の編集情報 (`data/surveys/editorial/editorial.json`) の読者の問い 27 件が、転送済みのランキングのキー (`data/site/url-history/ranking-redirects.json` の `from`) を指していて、調査のページの「ほかのランキング」と代表カードから落ちている (`apps/web/src/app/survey/[surveyKey]/page.tsx` が実在キーだけに絞るため)。転送先のほとんどは `norm` 付きの親のページで、問いの文 (「人口10万人当たり〜」) が親の既定の見せ方と食い違う。次: survey-curator が 27 件ごとに、転送先のキーへ差し替えるか (`?norm=` を問いのリンクに持たせる型の追加が要るか) を決める。再現: 編集情報の各 `readerQuestions[].rankingKey` を転送の `from` と突き合わせる。完了条件: 突き合わせが 0 件。
- **27 件の対応 (2026-12-12)**: 24 件を転送先と見せ方 (`?norm=`) に繋ぎ直し、3 件 (転送先が同じ調査のランキングに無い) を外した。municipal-settlement-survey は 3 件を割ったので「住民1人当たりの固定資産税が多い都道府県は？」を足した (文面は agent が書いたので、オーナーか survey-curator の確認が要る)。見せ方付きの問いは注目欄に出さない (注目欄の値は実数で読むため)。**残り**: (a) 注目欄を見せ方の値で出す案 (`readRankingValuesFromR2` に norm を渡す) は未実装。(b) ranking-redirects の転送先が問いの文面と合わない例 (traffic-accident-deaths-per-100k → traffic-accident-deaths-per-100-accidents の series など) を人が確かめる

### [GA4-FULL-MEASUREMENT-01] GA4 を全ページで使い切る (計測の是正 → 文脈・操作・成果 → API 登録 → 週次集計・BigQuery)
タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-09-26] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: Phase 6 は BigQuery の課金の確認の後

- **済み (2026-09-26)**: Phase 0〜5 は完了 (計測の是正、文脈・操作・成果のイベント、Admin API での登録、週次 GA4 snapshot の追加ファイル、効果判定エンジンの `ga4-improvement` adapter)。
- **見送り (2026-09-26 判断)**: Geo の pathname 書き換え (2026-09-05 に意図して入れた共有 URL 形式のため)、survey / affiliate 集計への Japan フィルタ追加 (実験の観測期間中で比較基準がずれるため)、NSM snapshot の旧定義の改名。
- **残り**:
  - **Phase 6**: `fetch-ga4-bigquery.mjs` で週次集計 (journeys / search-terms / unregistered-params / session-depth)。`analytics_463218070.events_*` が出来ていることを確かめてから作る。課金の有無を確認し、クエリに `maximumBytesBilled`。
  - 別件 (オーナー判断): `kakkom@stats47` がプロジェクトのオーナー権限と鍵を持つ (未使用なら鍵を削除するか)。
- **完了条件**: `npm run google-admin:audit-api` で Phase 4 の全件が confirmed-registered、key events 4 件、BigQuery link 1 件、拡張計測の二重 page_view 警告なし。次の日曜 snapshot に Phase 5・6 の新ファイルが出る。

### [AREA-PAGE-LAYOUT-01] 県ページの長さと節構成を整理し、内部用語と表記揺れを除く

タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: ① スマホの 2 列カード

- **背景 (2026-09-25 `/areas/13000` 実測)**: 390px でページ高 13,174px。
- **次**: ① スマホでも数値カードを 2 列にする。② 数値の少ない節を統合し、「暮らし」と「安全・くらし」の区分を決め直す
  (`area-databook-designer`)。③ 「保存則」を読者向けの表現に直す。④ 単位記号・小数桁を共通の書式に揃える。
  ⑤ 交通事故の年の型を出典で確かめる。
- **進捗 (2026-11-25)**: ③ は表示面では解消済み。`apps/web/src` の area 系に「保存則」は 0 件、本番 `/areas/13000` と `/areas/02000/landslide-exposure` の表示にも無い。`packages/gis` の定義の説明文に残るが、表示は `toGeoReaderTerms` が置換する。残りは ①②④⑤。
- **完了条件**: 390px のページ高が現状比で大きく減り (目標値は ① の実装後に実測で決める)、1 指標だけの節が無く、
  内部用語と表記揺れが 0 件。
- **全面点検の指摘 (UI 全面点検 (2026-09-25・本番 44 URL × 7 幅 = 308 枚を撮影、250 枚を目視。`UI-FULL-SWEEP-01`))**: 640 / 768px で「他県と比較」ボタンが 2 行に折れる / 「47位」が「47/位」と折れる /
  県×テーマページ (`/areas/*/<theme>`) の「〇〇県の視点」帯が 390px で細かく折り返す、ページ内ナビの末尾が途中で切れる、プロフィールへのリンクが 2 回続く、
  見出しと 1 文だけの中身の無い節、カード名に節の名前が繰り返される、人口移動フローの県選択が空欄、5 枚目のカードが単独で残る。
  `/areas/02000/landslide-exposure` で「0 区域」が 2 位 (順位の向きが不明)、「単年データのため推移グラフはありません」のカードが 8 枚続く。

### [AREA-SPECIALTY-IMAGES-01] 都道府県ページの特産品画像が未生成で頭文字タイルのまま

タグ: [コンテンツ品質] [種類:制作] [実行:対話] [検証:週次 page-quality の degraded_images が prefecture-detail で 0] [起票:2026-09-23] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 欠けている画像 (R2 で 404 の 21 枚) の一覧の確定

- **owner**: area-curator (対象の確定) / image-prompt-curator (画像)
- **実測 (2026-09-23)**: 600 URL の試運転で 12 県・21 枚の `app/areas/<code>/specialty/*.webp` が R2 で 404 (例: 07000 nameko / 10000 brix-nine・aka-imo / 12000 tomisato-suika・shiro-takenoko / 22000 midori-mai・kajiki / 24000 ise-hijiki・ao-sanori)。
- **次**: 週次結果から欠落の全リストを出し、台帳 `areas.editorial` の特産品と照合して画像を用意するか、画像を持たない表示に統一する。
- **完了条件**: 週次監査の `degraded_images` が 0、または画像を出さない設計に決めて代替表示を正式化している。
- **決定 (2026-10-26 オーナー)**: 頭文字タイルの正式化はせず、欠けている画像を用意する。次は週次監査の `degraded_images` から欠落の全リストを出し、image-prompt-curator で生成する。
- **欠落の一覧 (2026-11-25)**: 特産品 375 件のうち公開 R2 で 404 は 21 件・12 県 — 07000 nameko / 10000 aka-imo・brix-nine / 12000 mineoka-gyunyu・shiro-takenoko・tomisato-suika / 19000 yugao / 22000 kajiki・me-kyabetsu・midori-mai / 24000 ao-sanori・ise-hijiki / 28000 botan-nabe-inoshishi・tamba-dainagon-azuki / 32000 ita-wakame・shussai-shoga / 33000 satosho-makomotake / 39000 monpa-ebi / 43000 shichijo-melon / 45000 miyazaki-boshiitake・miyazaki-jidokko。残り: 21 枚の生成と CI 経由の反映。

### [MEDIA-AFFILIATE-RELEASE-01] 媒体別画像と記事別アフィリエイト監査を公開まで完了する

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npx tsx .claude/scripts/ads/audit-affiliate-relevance.ts --check] [起票:2026-09-17] [領域:広告] [待ち:承認]
- **2026-12-04 前提の変更**: アフィリエイトは停止中。記事ごとのアフィリエイト監査は進めず、画像の部分だけ残す。

- **owner**: chart-author（ブログ・note画像）/ affiliate-manager（関連性判断）/ devops-runner（検証・公開段取り）
- **次（実行順）**: ①develop→main反映後、`regenerate-blog-svgs` workflowをdry-runし、全ブログのmobile画像生成結果とギャラリーを目視する。②承認後、対象を限定してR2へexact publishし、PC/mobileの切替を代表記事で確認する。③`data/affiliate/relevance-latest.json`の270候補を意味レビューし、必要な記事だけ理由付きで`BLOG_AFFILIATE_POLICY`へ追加する。④既存note画像をmobile方針で再生成・差替えし、note本文の視認性を監査する。⑤web全テストを再実行し、survey timeout 1件・product OGP 2件・right-rail contract 1件が再現する場合は今回の変更と分離して起票する。
- **禁止**: 候補270件を機械判定だけで一括変更しない。テスト契約を弱めない。ユーザー承認なしにdeploy・R2 write・note公開を実行しない。
- **完了条件**: ブログのPC/mobile画像が全対象で生成・目視・公開確認済み、note既存画像の差替えと監査が完了、関連性候補が全件レビュー済み、今回変更に属するwebテストがgreenである。
- **2026-11-30 オーナー判断 (調べ直しのおすすめどおり)**: note の画像は NOTE-BODY-QUALITY-PILOT-01 へ寄せ、270 件は作り直してから意味レビュー / 公開・R2 正本

### [LOCAL-RESOURCE-BUDGET-01] 資料の復元経路と再起動後のメモリ削減効果を確認する

タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-09-10] [領域:管理]

- **owner**: devops-runner（計測・保持確認）／オーナー（Codex再起動）
- **次（実行順）**: ①次回Codex再起動後に local:health を実行し、重複MCP設定変更の適用とNode数・専用メモリを同じ代表作業で比較する。②日本国勢図会のprivate Drive保管6分割bundleをWindowsへ復元し、既存source-vaultのSHA-256検証と再展開検証を通してから books/ を回収する。③残る一時GISの原本ZIP・固有スクリプトは取得URL・成果保存先・復元手順がそろうものから回収する。
- **再開材料**: 端末内 .local/resource-health/ の計測・掃除・GIS復元台帳、既存 source-inventory/japan-zue/2025-26/source-bundle-manifest.json。Driveの日本国勢図会/2025・2026年版にmanifestと6分割ファイルの存在・非共有・容量を確認し、ローカル1746ファイルのhash一致と全profileのcoverage 100%は検証済み。Drive connectorのバイナリ返却先はsediment URIで、このWindows端末への復元経路は未確立。
- **停止条件**: 未検証のDrive原本・GIS・WIP・認証profileを削除しない。既存セッションの一括終了やGit履歴リセットで軽量化しない。Node数・メモリはツール稼働を含む瞬間値であり、条件を合わせず削減効果と断定しない。
- **完了条件**: 再起動後の同条件計測を保存し、参考文献のDrive復元検証と source-vault:check が通る。GISは回収した各対象から保全先と再生成手順が辿れ、保全できないものには保持理由を残す。導入済み予算・定期点検方式は local-environment.md と自動化インベントリを参照する。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: なし(ローカル)。理由: 未検証の原本を削除しない停止条件あり

### [SNAPSHOT-EDGE-PURGE-GAP-01] snapshot 同期後にエッジが旧 HTML を配信し続ける

タグ: [種類:不具合] [実行:対話] [起票:2026-08-17] [領域:管理]

- **owner**: Claude Code
- **症状 (2026-08-17 実測)**: `sync-snapshots --only ranking-items` 完走後も `/ranking/marriages-per-total-population` の `<title>` が旧値のままだった。R2 と Worker は正しく (`?cb=<random>` で迂回すると新 title・MISS)、Cloudflare エッジだけが stale (`cf-cache-status: HIT`)。origin は `max-age=0, must-revalidate` を返すのにエッジが HIT を返すので、Cache Rule が Edge TTL を上書きしている。エッジにエントリが無い URL は新値が出るので、「1 ページ直ったから反映済み」と判断すると取りこぼす。
- **構造**: ページ経路のエッジコピーを消す手段がリポジトリ内に無い。`purge-worker-cache.ts --all` (sync-snapshots の後段) は Workers Cache のみ、`purge-cache.ts` (`purge-cdn.yml`) は `storage.stats47.jp` のみで、`purge_everything` でもページの `age` はリセットされなかった。デプロイすれば buildId が変わって消える (2026-08-17 に実測) ので、「snapshot 同期だけして数日デプロイしない」期間が stale の危険窓になる。
- **次**: (1) Cloudflare ダッシュボードで stats47.jp のゾーン ID と Cache Rule の Edge TTL を確認する (オーナー領域。`CLOUDFLARE_ZONE_ID` が storage 用の別ゾーンを指している可能性を含む)。(2) ページ経路に届く purge 手段を決める (正しいゾーン ID での purge / Cache-Tag / `--files` のホスト対応のいずれか)。(3) 決まったら `sync-snapshots` に配線する。
- **完了条件**: snapshot 同期の次のデプロイ後に本番 `<title>` を Googlebot UA で実測して新値になっている (代表 2 URL 以上)。判断できるまでは同期後の実測手順を SKILL に残す。
- **停止条件 / 承認境界**: ゾーン全体 purge は本番のキャッシュを一斉に落とすので、恒久配線はオーナー承認を経てから。Cloudflare の設定変更も outward-facing。
- 関連: `.claude/skills/db/sync-snapshots/SKILL.md` / `packages/r2-storage/src/scripts/{purge-worker-cache,purge-cache}.ts`
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 外部設定(Cloudflare)。理由: 08-17 実測で HIT のまま stale

### [THEME-EXPANSION-IMPLEMENT-01] 地震曝露の住宅部分に使える全国空間原典を確保する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-09-09] [領域:データ]

- **済み (2026-11-14・8aab22c53)**: 令和2年国勢調査 地域メッシュ統計(全国・250mまで・世帯単位・建築時期なし・小メッシュは秘匿)、住宅・土地統計調査(メッシュ集計は確認範囲で見つからず)、J-SHIS API一覧(住宅項目なし)を確認し、候補105の decision と全体実装記録 `data/themes/evidence/2026-09-10-all-expansion.json` の housingSourceInvestigation に記録した。
- **残り (原典探索)**: ①e-Stat 統計GIS の画面で住宅・土地統計調査にメッシュ区画の選択肢があるかを確認する。②J-SHIS の個別API詳細とダウンロード提供物に住宅・建物の項目があるかを確認する。③見つからなければ総務省統計局または防災科学技術研究所へ提供有無を照会する(外部連絡はオーナーの許可が要る)。
- **残り (判断)**: 推奨は、住宅戸数の原典が見つかるまで候補105の住宅部分を未充足のままにすること。根拠は、国勢調査の住宅項目が世帯単位で、停止条件(一般世帯を住宅戸数の代用にしない)に当たるため。代案は、theme-designer が「住宅に住む世帯の震度帯別」を世帯と明示した別指標として採用し、J-SHIS との空間対応・県別途中artifact・保存則を実装すること。この場合も住宅の耐震性の結論にはしない。
- **停止条件**: 全国住宅の原典が確保できない間は未充足を維持する。人口・一般世帯・建物棟数を住宅戸数の代用にしない。PLATEAU等の部分カバレッジを全国値にしない。原典未発見を全国に存在しないという断定にしない。
- **完了条件**: 住宅部分を原典から再現でき、定義・時点・空間集計・配信値の整合を検証し、候補105のdecisionと全体実装記録へ証拠を反映する。公開後の計測と品質観測は `THEME-EXPANSION-EFFECT-01` へ接続する。
- **オーナー決定 (2026-11-24)**: 推奨どおり 住宅戸数の原典が見つかるまで候補 105 の住宅部分を未充足のままにする を採る (判断待ちのカードは推奨どおりで進めてよいとの指示)。次: 残りの原典探索の ① (e-Stat 統計GIS のメッシュ区画の確認) から始める
- **進捗 (2026-11-25・7042be608)**: J-SHIS の個別 API 13 件とダウンロードのページ (2026-11-25 取得) に住宅・建物の項目は見つからず、曝露の項目は人口だけだった (各 CSV の列そのものと Map R・Labs は未確認)。証拠の JSON に URL と取得日つきで記録した。残り: e-Stat 統計 GIS の画面確認、外部への照会 (オーナーの許可が要る)。

### [NOTE-BODY-QUALITY-PILOT-01] スマホで読める本文画像・配置・導入・出典・導線を6記事で試作する

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-16] [領域:チャネル] [待ち:承認]

- **旧ID**: `NOTE-ARTICLE-QUALITY-PILOT-01` (2026-10-18 改名。調査記録 `data/note/evidence/note-article-quality-audit-20261016.json` は旧IDのまま)
- **owner**: note-manager（本文・導線と公開段取り）/ chart-author（決定的な統計図）
- **調査と方針**: 上記 evidence、`docs/30_note記事企画/note戦略.md`「本文品質の改善方針」。既存note画像是正の実行単位として `MEDIA-AFFILIATE-RELEASE-01` ④へ接続する。カバーの残計画は `NOTE-COVER-IMAGEGEN-ROLLOUT-01`。
- **済み (〜2026-11-02)**: 管理画面 `/channel/image-templates`・`/channel/image-library`・`/channel/quality` と R2 保存・照合・復元の基盤は実装済み (契約は `apps/admin/README.md`)。
- **画像型の再開地点**: `/channel/image-library?q=MOBILE-PILOT-01` の6候補（ランキング・地理形状地図・散布図を各2枚）を採択・修正し、型の方針を確定する。家計は固定した検討見本の表示と候補採用を分け、`candidateMatches=false` で隠さず4媒体に表示できるようにする。note2記事の色の説明・順位・30℃未満の記述の矛盾、散布図2記事の過去入力復元の確証を解決してから公開する。その後に全件を標準適合・再生成・個別判断・入力不足へ分類する。青の統一・旧候補再確認・未登録媒体の試作も継続。
- **分類の再開地点**: `/channel/image-library?queue=classification` と `/channel/image-templates?template=table&medium=compare&purpose=ranking`。SNSの未分類347枚 (旧Drive原本の取得・照合待ち215・保存原本の記録なし129・現行型に確定できない3) を継続する。分類履歴・個別方針は `data/content-operations/quality.json` の画像レコード、noteカバーは既存専用台帳。分類の確定と品質合格・公開採用を混同しない。
- **保全の残作業**: `data/content-operations/live/image-migration.json` (正本は private R2、`npm run media:state:pull`) の未取得をDrive接続端末で `media:migrate -- --all --verify-existing --apply` により再開する。不一致は元ハッシュの画像を回収するまで停止。note-only本文回収は `NOTE-BODY-RECOVERY-01`。元データ未保全の図は値を推定せず入力を回収する。台帳上の保存記録は全記事の固定数値・図版入力が揃う保証ではない (根拠は evidence の `imageReproducibility`)。
- **対象候補（3記事ずつ・試作の上限）**: ①`recovered-n80e58a01f660`・`recovered-nf962c6702b93`・`recovered-n023501038bd5`。②`a-kakei-aichi`・`recovered-n03e45e40d3a7` (`d-geo-ipss-prefecture-map` は 2026-12-04 に note から削除したので外した。3 本目は選び直す)。
- **次・実行順**: ①stats47の最新完全な期間集計を取得し、対象・維持記事・既存下書き・最近のカバー変更時刻を固定する (取得失敗を古い正常値で隠さない)。②前半3記事の旧図と候補を390px/320pxで比較する。③見出しと図の対応、短い導入、記事末の出典、主CTA1つ＋副最大2つを本文差分として提示する。④後半3記事へ型を適用し、マガジンの実所属と読む順を確認する。⑤承認された記事だけ保存・公開し、同じURLで図とカードの表示・クリック先を読み戻す。
- **再発防止の実装候補**: 既存render-spec/入力SHA/単位・年/版の検査を再利用し、重複画像・CTA件数・指標と商品の対応・公開カードの空欄を検査する。意味の一致・縮小後の読みやすさは目視。未実装gateを実装済みと扱わない。
- **画像基盤の完了条件案**: 元データ/生成条件/完成画像の不足を区別し、当時の固定値でのデザイン更新と最新データ更新を別操作にする。代表図を別端末で復元・再生成し、対象利用先と旧新比較を辿れること。カバーのAI生成は別契約を維持し、統計図に流用しない。
- **関連タスク**: 空欄カードの復旧結果 `data/note/evidence/note-card-repair-result-2026-10-26.json`、導線 (元データカードの文言と行き先) は `NOTE-PUBLISHED-AUDIT-01`。先に全件のカード修復やマガジン作成を再実行しない。
- **停止条件・公開境界**: 管理画面・台帳・R2画像保存の実装と旧画像の検証付き移行は承認済み。数値・原典・集計単位が不一致、既存下書きがある、カードの公開表示が確認不能、本文の別変更を巻き込む場合は当該記事を止める。note公開・R2正本更新は差分レビューと当該反映指示後。統計図をimagegenで描かない。SNS下書きの承認・予約・公開は変更しない。
- **完了条件**: 最大6記事で修正前後・採用図版・本文差分が確認され、承認対象だけ公開実測を通る。対象外本文・価格・公開状態を保持。共通生成・検査・保存手順を次記事でも再利用できる。効果観測を行う場合は最新baseline・対象・交絡・指標・期限を揃えて既存改善台帳へ引き渡す。記事内クリック・読了が未取得なら判定不能と明記する。画像制作だけで公開・効果検証を完了扱いにしない。
- **統合 (2026-11-22 棚卸し): `NOTE-CIRCULATION-CTA-01`** note の回遊と CTA を catalog から決める。このカードの対象記事で、案内する商品と記事の指標・年・粒度が一致するかを確かめ、重複 CTA と空欄カードも同じ公開面で直す。マガジン再編 (残り draft 36 本) の元の全文は `git show 47aa651d1^:.claude/todo/backlog.md` の `[NOTE-MAGAZINE-REORG-01]`。
- **進捗 (2026-12-02・散布図の型)**: 画像ライブラリの索引 (`media:inventory:web -- --all --refresh --apply`) を手元で作り直し、管理画面で画像が出るようにした (10-17 の索引が 12-01 のブログの図の描き直しと食い違い 409 になっていた)。**R2 の正本への書き戻し (`media:state:push`) は未実施** (オーナー承認待ち。他の端末の画面もこれで直る)。散布図の 4:5 版は既存の `apps/admin/lib/template-relationship-scatter.ts` にあり、型の方針 v4 との差 (名前の数・単色・軸の年) を任意オプション (`maxLabels`・`namedOnly`・`singleColor`・軸ラベルの改行) で埋めた (未 commit)。10-17 の散布図の候補 2 枚は旧い制作仕様 (1280×1920) で採用できないため、新しい 2 枚を作った。**残り**: ① 候補の登録と採択 (R2 保存を伴うのでオーナーの OK 後) ② 方針 v4 をブログの本番経路 `generate-article-charts.ts` (`type-chart-input.ts` の `scatterChartFromArticleData`) の既定にするかの判断と、上のオプションを使う配線 ③ 注記「47都道府県・点線は回帰線（因果を示さない）」を図の中に入れてよいか (`chart-image-copy.md` の「免責は本文へ」との関係。オーナー判断)。

### [ISSUE-AXES-01] 問いの台帳の分析の軸を全件に付け、テーマ・県・ブログへ展開する

タグ: [種類:改善] [実行:対話] [起票:2026-11-10] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 未検証 105 件を 30 件ずつ検証する

- **owner**: Claude Code (`/manage-issue-ledger`)
- **正典**: 軸の書き方は `docs/01_技術設計/03_情報設計.md`「問いの台帳」、規則は `packages/ops/src/issues/issue-graph-core.mjs` の `resolveAxesFigure`。確認は `npm run issues:check -- --axes`
- **済み (2026-11-10)**: active な問い 291 件すべてに軸を付けた (headless `label-issue-axes.ts` の下書き、API 換算 計 $0.57)。
- **済み (2026-11-10 追記)**: 軸のデータを参照の形 (`data`: `{metric, grain?}` / `{series}`) にし、実在を `check-datasets` の refs、粒度を `issues:check` が見るようにした。
- **残り**: ⓪ 「別粒度」33 件。市区町村の問い 27 件は、同じ意味の市区町村の指標が無い (率と件数の違い・年齢と性別の絞り込みの違いを含む。A12・C04 だけ置き換えた)。全国の問い 6 件 (K03-1・K03-2・K04-1・K05・K05-2・K08-1) は、使う品目の全国の時系列が家計の分析単位 (`kakei-analysis-catalog.ts`) に無い。どちらも指標か分析単位を足すまで「別粒度」のまま残す (e-Stat の値の確認が要る) ① 「未検証」133 件は `npx tsx packages/ai-content/src/scripts/label-issue-axes.ts --fill` を端末で実行して下書きし、見てから `--apply` する (2026-11-10 の空実行で候補のある問い 118 件・候補 0 件 15 件。データの無い側にだけ足す)
- **完了条件**: 未検証が 0 か、残りに指標が無い理由が書かれている。②③④ の検査が PR CI で走る
- **進捗 (2026-11-24・d0f11ceaa)**: 未検証の問い 133 件のうち 42 件の、データの無い側に指標・系列を足した (軸が測る量と指標の定義が一致するものだけ)。残り 91 件は、選べる指標が無いか近いだけのもの。残りに指標が無い理由を書くのと、②③④ の検査を PR CI で走らせるのが残り。
- **進捗 (2026-11-25)**: ⓪ の「別粒度」33 件を市区町村の指標と突き合わせた。置き換えられるのは J05 の「1人あたりごみ排出量」→ `waste-per-capita-per-day` (city) の 1 件だけ (台帳への反映は未実施)。残り 32 件は同じ意味の指標も分析単位も無い。
- **進捗 (2026-11-25・f9394986c)**: J05 の結果の軸を `waste-per-capita-per-day` (city) に結んだ。J05 は説明側に県粒度の指標が混ざるので、状態は未検証 → 別粒度 (未検証は 106 → 105)。

### [KAKEI-EXPANSION-02] 家計調査2025 refreshと残品目

タグ: [種類:制作] [実行:ユーザー] [起票:2026-07-10] [領域:データ]

- **owner**: Claude Code
- **正典**: 切り口台帳 `data/surveys/lenses/kakei-chousa.json` (品目の採否は `data/estat/kakei-ledger/decisions.json`)。2025年次の都市表ID・コードの詳細は `.claude/skills/estat/references/household-expenditure-survey.md`。
- **到達 (〜2026-11-02)**: 2025年年報の公表を確認し (trigger 充足)、上位5品目と安全に接続できる指標を2025年表 (支出額 `0004023605`・数量 `0004023606`) へ更新して R2 に反映、PR #1205 を main へ統合した。旧表に残っていた 6 指標も新表へ移し、エンゲル係数・情報通信係数も 2025 年へ伸ばした。ネクタイ・ストッキングは 2025 年改定で統合されたので 2024 年が最終と注記。3 年平均は指標にせず、記事の接地器 `.claude/scripts/blog/fetch-kakei-city-average.mjs` (52 市・N 年平均) で扱う。流入上位の記事 (餃子・豆腐・カレールウ・もち・小麦粉) を書き直し、パンの 52 市 3 年平均の新記事を足した。
- **進み (2026-11-09)**: ① の流入上位 6 本 (チョコレート・すし・緑茶・即席麺・清酒・牛肉) は公開済み。続けて直近 4 週の GSC 表示順の上位 15 本 (京都の食卓・こんにゃく・給食費・豚肉・こんぶ・さつまいも・みそ・小麦粉・ミネラルウォーター・生うどんそば・鶏肉・アイス・福島の食卓・もも・チーズ) を書き直し中。残りは約 109 本で、同じ順で 15 本ずつ進める。書き直しで分かったこと: 本文が他の指標の順位 (外食・乾麺・醤油など) を引いている記事は、`refresh-article-data-years.mjs` が図の指標しか取り直さないので、他指標の順位も 2025 年で数え直す必要がある (福岡の家庭と外食の逆転が成り立たなくなり、醤油は g と ml を取り違えていた)。リンク先の `blog:udon-soba-food-culture-prefecture-map` は 2024 年の値のままで、リンク元の生うどんそばの記事と数値が食い違う。
審査と公開 (2026-11-13 完了): 11-10 に headless で書き直した 109 本は全部公開した (13 本は 11-10 の `63e744a78`、96 本は 11-13 に blog-critic の審査 PASS で公開 run `43422536777`・`43428818197`・`43434762670`)。退避ブランチ `wip/kakei-stale-rewrite-2026-11-09` は削除した。96 本の blog-critic の初回審査は PASS 20・REVISE 76 で、指摘の修正と再審査 (`blog-revise-fix`) の後に全本 PASS。headless の critic が PASS にした 30 本も初回 PASS は 9 本だけだった (差し戻しは題や結論が順位データと矛盾・題の約束に本文が答えていない、が主)。headless の PASS を公開の根拠にしない。費用の実測は full 審査 1 本約 16 万トークン、修正と再審査 1 本約 34 万、合計約 4,300 万。R2 の本文は 96 本とも新しい版だが、本番ページは 18 本が旧版のまま (`BLOG-ISR-STALE-ON-REVISE-01`)。
書き直しの道具の不足 (2026-11-09 の 15 本で実測): ① `refresh-article-data-years.mjs --apply` は `-dark.svg` を作らず gate が落ちる (`generate-article-charts.ts --slug` を続けて実行して補う) ② ランキング以外の図と派生図 (時系列・数量×価格) は「手作業」に回る ③ `build-kakei-quantity-price.mjs --base-dir` に絶対パスを渡すとリポジトリ直下の `var/` に書く ④ 本文に書く前年の値を data に置く場所が無く、quality-gate の `VALUE_MISMATCH` 警告になる。家計調査の市別の値は単年のぶれが大きい (前年比 50% 超が 846 件中 69 件) ので、単年の順位から構造を断定しない書き方を書き手に渡す。
- **次**: ① 題に旧年の値が残る記事の書き直しは完了した (11-13)。次の本番デプロイの後、旧版のままだった 18 本が新版になったかを確かめる。② 合算6件を個別照合し、分類変更5件は新定義に合わせて採否を決める。③ 記事URLの公開判定 (PR #1206) とデプロイ後の全体スモークの失敗 10 件 (変更前と同じ) は別途是正。
- **停止条件**: 未投入の2025値を公開ページへ書かない。3年平均を年次値の指標として代用しない。既存記事の年・図の更新はランキングの値が確認できてから行う。
- **完了条件**: 既存metricの年次更新を検証し、需要確認済みの追加候補だけが小バッチの投入判断に到達する。
- **進捗 (2026-11-24・aa3cb636d)**: ② は済み。合算 6 件を 2024 年の旧表と新表で 53 地域ずつ照合して不一致 0・欠測 0、分類変更 5 件は fr7.pdf の「統合する項目」で確かめ、「他の被服のその他」に系列の終わりを書いた。残りは ① 18 本の本番反映の確認と ③。
- **本番の確認 (2026-11-25)**: 11-13 前後の家計の記事 108 本で、公開 R2 の題と本番の `<h1>` を比べ、107 本が一致した。`natto-consumption-expenditure` だけ本番が 301 (→ `natto-consumption-east-west-divide` は 200)。元の「18 本」の slug は記録に無く特定できなかった。残り: ② 合算 6 件と分類変更 5 件、③ PR #1206 とスモークの失敗。

### [ACTIONS-EXPRESSION-INJECTION-01] workflow の式インジェクション残 11 件

タグ: [種類:不具合] [実行:ユーザー] [起票:2026-07-30] [領域:管理] [待ち:承認]

- **owner**: uruhayato373 (人間の PR でのみ着手できる)
- **★backlog-loop では閉じられない**: 対象が `.github/` だけで、ループの verify はそこを禁止パスにしている (workflow を書き換えられるとループが自分の制限を緩められるため)。人間の PR で 3-4 本ずつ進める。
- **背景**: `${{ inputs.x }}` を `run:` の中へ直接展開している箇所。
- **済 (2026-10-06 第 1 弾・未発火)**: `fetch-metrics-weekly` / `migration-flow-weekly` / `sns-weekly-report` / `blog-remediation-daily` を step の `env:` 経由に書き換えた (actionlint exit 0)。各 workflow を 1 回発火させる確認は未実施。
- **次**: 残りの `blog-auto-publish` / `publish-ai-content` / `sync-snapshots` を `env:` ブロック経由に書き換える (`data-refresh.yml` が手本)。併せて `languages` に `actions` を足すか判断する (足すと残件が一斉に critical で出るため、書き換えを先に済ませる)
- **完了条件**: 上記走査で 0 件、かつ actionlint exit=0
- **制約**: 1 PR で全 workflow を書き換えない (デプロイ経路の workflow が多く、壊すと配信が止まる)。3-4 本ずつに分け、変更した workflow は実際に 1 回発火させて確認する
- **進捗 (2026-11-24・ff887e273)**: publish-ai-content と sync-snapshots の inputs を env 経由にした (blog-auto-publish は既に env 経由)。残り: ① 変えた 2 本が次の実行で通ることを確かめる ② 同じ形がカードの 3 本の外にも自由文字列の inputs で残る (purge-cdn の prefix、publish-blog の slug・published_at、regenerate-blog-svgs の slugs、generate-ogp-images の slugs、sns-port-bubble-daily の metric など。走査で計 66 箇所) ③ actionlint はこの Mac に無く未実行。
- **進捗 (2026-11-25・83f9462d1)**: purge-cdn・regenerate-blog-svgs・generate-ogp-images・sns-port-bubble-daily の 4 本を `env:` 経由にした (`run:` 内の式は全 workflow で 79 → 64)。残り: publish-blog 15 件 (slug・published_at で注入面が最大。次の先頭)・affiliate-ga4-weekly 11 件・r2-maintenance 6 件ほか。変えた 4 本の次の実行での成否は未確認。actionlint は Mac に無く未実行。
- **進捗 (2026-11-25・54474eeb8)**: publish-blog (15)・affiliate-ga4-weekly (17。カードの 11 は旧式の数え方)・r2-maintenance (6) の `run:` 内の入力の式を `env:` 経由にした (workflow の契約テスト 256 件通過)。レーンの走査で残りは 26 件。変えた 7 本の実発火と actionlint は未実施。
- **進捗 (2026-11-25・937d46486)**: estat-catalog-monthly・ksj-aggregate-ingest・cloudflare-monthly-snapshot・ctr-improvement-monthly の `inputs.*` を `env:` 経由にした (4 本で 17→0。workflow の契約テスト 256 件通過)。`inputs.*` を含む残り: cleanup-r2-sns-videos・commute-flow-ingest・infra-history-publish・r2-isr-gc・google-admin-settings・ai-content-gemini-daily ほか。`github.run_id` などの注入面でない式は数えない。変えた 11 本の実発火と actionlint は未実施。

### [CHART-LINEAGE-RESIDUAL-01] 元データ喪失図表の手動系譜残件

タグ: [種類:不具合] [実行:対話] [起票:2026-08-12] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 県民所得の取り込み結果の確認

- **owner**: Claude Code
- **対象の正典**: `data/blog/svg-lineage-queue.json` の `residualCard === "CHART-LINEAGE-RESIDUAL-01"` (2026-08-27 時点で非タイルマップの手動判断残件 93 枚)。現行のranking自動復元器が確証できる残件は0。
- **散布図の残り 5 枚と律速**: `international-cooperation-volunteer-map/{travel,foreign-pop}-vs-volunteer-scatter` (「国際協力ボランティア率」の metric が SSOT に無い)、`per-capita-income-gap/income-vs-industry-scatter` と `purchasing-power-adjusted/income-vs-price-scatter` (1人当たり県民所得の現行基準が `isActive:false` / 値未投入。`data/data-refresh-requests.json` で 2021 年度取り込みを要求済)、`foreign-residents-diversity-map/manufacturing-vs-foreign-scatter` (X 軸の算出式と年次を特定できない)。
- **タイルマップの残り 6 枚**: `per-capita-income-gap/income-map`・`purchasing-power-adjusted/income-map` (県民所得)、`international-cooperation-volunteer-map/volunteer-rate-map` (ボランティア率)、`alcohol-prefecture-map/alcohol-consumption-map`・`food-consumption-prefecture-battle/ramen-gyoza-tilemap`・`waiting-children-progress/waiting-children-map` (指標・年次の同定が要る)。上の 3 記事は両方の図が同じ SSOT 欠落で止まっているので、指標を投入して先に片付ける。
- **次**: ① 県民所得の取り込み結果を確認し復元 ② 国際協力ボランティア率の e-Stat 表を `estat-researcher` で特定 ③ 製造業の算出式は記事本文の記述から再構成できるか確認する
- **統合 (2026-10-26 オーナー判断): `TILEMAP-LINEAGE-01`** タイルマップの手動系譜残件
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 10 行のうち 7 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[TILEMAP-LINEAGE-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **次**: (a) 元データ消失 7 枚 → SSOT から復元する。(b) 年不確定 2 枚 → 人が年を決めてから固定する。
  - **完了条件**: 123 枚すべてが `lintTileGridQuality` + `lintSvgSize` を error 0 で通る。
- **完了条件**: `chartType === "scatter" && status !== "both"` の非正準が 0 枚 (測定: S3 実体を読む。公開 URL は `max-age=14400` で最大 4 時間古い)
- **禁止**: SVG のピクセル座標から値を逆算して data json にしない (`blog-data-schema.md` §1.7)。一致率が足りないまま「だいたい合っている」で復元しない。復元できないなら記事から図を外す
- **観測 (2026-11-25)**: `svg-lineage-queue.json` で散布図 205 枚のうち status が both でないものは 0 枚 (S3 実体では未測定)。残りはタイルマップ側 (統合した TILEMAP-LINEAGE-01 の 123 枚の検査) と、キューで neither の図。
- **① の確認 (2026-11-30)**: 1 人当たり県民所得 `per-capita-prefectural-income-h27` は isActive true で、公開 R2 の values.json に 2012〜2021 年度の 470 行がある (旧基準の `per-capita-kenmin-shotoku-h27` は isActive false・2020 年度だけ)。県民所得を待っていた 4 枚 (per-capita-income-gap の income-map と income-vs-industry-scatter、purchasing-power-adjusted の income-map と income-vs-price-scatter) は入力がそろった。次は、この 4 枚の data JSON と source.json を作り直して描き直す。per-capita-income-gap の 2 枚は Kindle の図の校訂と重なるので BLOG-FIGURE-REDRAW-REGRESSION-01 と同時に扱う

### [PREF-OFFICIAL-STATS-01] 47都道府県の公式統計入口から需要を抽出
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 東京・大阪・長野など 10 県の巡回

- **済み (2026-11-14・コミットなし)**: 入口台帳 `open-data.prefecture-statistics` は47県・47件・確認日2026-07-18で検証を通ることを確かめた。
- **残り**: (1) 指標候補の記録先を決める。README にも台帳にも指標候補の表が無いため、新しい台帳として `config/datasets.mjs` と Schema を足すか、既存の `INDICATOR-CANDIDATES-01` の表へ入れるかを、最初に決める。(2) 入口ではなく、各県のダッシュボード・見える化・統計年鑑・オープンデータの実ページを対象に巡回する。トップや主要画面に出る指標の原文名・定義・単位・粒度・年次・一次出典を記録する。(3) ダッシュボードや年鑑を持つ県(東京・大阪・長野・静岡・福岡・宮崎など、入口台帳の URL から先に辿れる県)から着手し、10県前後ずつ別コミットで進める。(4) 複数県で反復する指標だけを残し、既存 metric と ThemeCatalog に対する非重複と、47県の全国比較可能性を一次データで確かめる。
- **完了条件**: 47県の確認が揃い、反復する指標が記録先に定義・単位・粒度・年次・一次出典付きで載っている。各候補について既存 metric との非重複と47県データの有無が判定済みで、`npm run validate:prefecture-statistics --workspace packages/data-configs` が通る。
- **進捗 (2026-11-25・b7b0988574)**: (1) 指標候補の台帳 (JSON + Schema・空の配列) を入口台帳の隣に足した。残り: (2)〜(4) の 10 県ずつの巡回。

### [INDICATOR-CANDIDATES-01] 指標候補キュー (P1/P2 検証済み)

タグ: [種類:制作] [実行:対話] [起票:2026-05-19] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: high の 1 件を data-ingester へ

一次統計の実在、都道府県粒度、既存 metric との非重複を確認した候補だけを残す。
需要未確認の大量候補、取得失敗、重複は削除済みで、再調査は Git 履歴から行う。
`parse-backlog.cjs` が次の表を読む。`high` は既存テーマの欠測または需要が明確、`medium` は鮮度・特殊軸・導入先の追加判断が必要。

| priority | candidate_slug | category | suggested_theme | estat_stats_data_id | rationale | status |
| --- | --- | --- | --- | --- | --- | --- |
| high | outpatient-consultation-rate-total | socialsecurity | healthcare | 0004026105 | 患者調査2023 cat01=1,cat03=4。既存テーマに全傷病の外来受療率がない | pending |
| high | inpatient-consultation-rate-total | socialsecurity | healthcare | 0004026105 | 患者調査2023 cat01=1,cat03=1。外来と対で医療アクセスを比較できる | pending |
| high | ambulance-dispatch-count | safetyenvironment | healthcare | 0000010111 | SSDS K1210、47県。救急搬送の基礎指標 | pending |
| high | infant-mortality-rate | socialsecurity | healthcare | 0003411730 | 人口動態統計2024、47県。既存healthcareの結果指標を補う | pending |
| high | average-household-members | population | population-dynamics | 0003414255 | 国勢調査2020 cdTab=1390、47県。人口動態テーマの世帯構造を補う | pending |
| high | working-age-population-ratio | population | population-dynamics | 0000010201 | SSDS #A03502、2024。年齢構造の基礎比率 | pending |
| high | juvenile-offenders-count | safetyenvironment | safety | 0000010111 | SSDS K4204、2023、47県。千人比は別calculated metricで扱う | pending |
| high | average-job-tenure | laborwage | labor-wages | 0003426933 | 賃金構造基本統計 cat04=01,cat03=01、47県 | pending |
| high | equivalized-disposable-income-gini | economy | real-income | 0003440743 | 全国家計構造調査2019表7-6、cat01=1（OECD新基準準拠）、47県・小数値 | pending |
| high | nursing-home-count | socialsecurity | aging-society | 0000010210 | SSDS #J022011、2023、既存4指標と非重複 | pending |
| high | life-time-use-series | laborwage | living-housing | 0000010113 | SSDS生活時間。sleep/housework/mealsのcdCat01確定後に個別keyへ分割する | pending |
| medium | household-head-average-age | economy | consumer-prices | 0003348239 | 家計調査2024、県庁所在市52件。都道府県値と誤認しない表示設計が必要 | pending |
| medium | fishery-species-catch-salmon | agriculture | fishery-marine | 0003425253 | さけ・ます類、2019、cat01=100-150。鮮度を明示する | pending |
| medium | fishery-species-harvest-nori | agriculture | fishery-marine | 0003425258 | のり類養殖収獲量、2019。既存魚種テーマの欠測 | pending |
| medium | fishery-species-harvest-oyster | agriculture | fishery-marine | 0003425257 | かき類養殖収獲量、2019。既存魚種テーマの欠測 | pending |
| medium | housing-seismic-retrofit-count | construction | safety | 0004025509 | 住宅土地統計2023 cat03=15。「耐震化率」ではなく改修実施戸数として扱う | pending |

**投入手順** (完了した行は削除する):

1. `parse-backlog.cjs` で候補を選ぶ。
2. e-Statメタと代表値を再確認し、`metric-config-standards.md` と `data-provenance-standards.md` に従ってconfigを作る。
3. config validation、R2 snapshot生成、ranking item、KNOWN/sitemapの順で整合を取る。
4. 本番反映はユーザー承認後にまとめて1回行い、HTTP 200、年、単位、代表値を実測する。
5. 完了した行は削除する。
- **棚卸し (2026-11-25)**: 候補の `infant-mortality-rate` は既存の `infant-mortality-rate-per-1000-births` (SSDS・2023 年まで) と同じ量で、非重複ではない。表 0003411730 が足すのは 2024 年だけ。候補から外すか、既存指標の年の追加として扱う。

### [METRIC-SUBTITLE-KAKEI-NOTE-01] 家計調査系 706 metric の subtitle が調査方法の定型文で、一覧・h1 直下に冗長表示される
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [検証:npm run validate:config --workspace=@stats47/data-configs] [起票:2026-09-16] [領域:サイト]

- **済み (2026-11-15)**: 本番反映 (#1275) の後に sync-snapshots (run 43662183177) が `ranking-items` を作り直し、R2 の納豆の item.json から subtitle が消えて note が annotation に入った。
- **済み (2026-11-14・58df1b88d)**: 家計調査の 825 指標の subtitle から調査方法の定型文を外し、note に「値は都道府県庁所在市（二人以上世帯）の年間値で、県全体の値ではない。」
- **残り**: ①main へのデプロイの後、オーナーの承認を得て `sync-snapshots` の `ranking-items` で R2 の item.json を作り直す (config の note が item.json の annotation になる)。②本番で `/category/economy`・家計調査の survey ハブ・`/ranking/natto-consumption-expenditure` を開き、一覧のタイトルに定型文の括弧書きが無いこと、詳細のチャート下に note が出ることを確かめる。③R2 が揃った後、`select-sidebar-items.ts` の `getSidebarDetail` の包含判定と `classifyRankingSubtitle` を縮めるかを決める。
- **止まっている理由**: R2 への書き込みと本番デプロイはオーナーの承認が要る。
- **残り (追補・2026-11-14)**: 家計調査の残り 25 指標は subtitle が「都道府県庁所在市の二人以上世帯の1世帯当たり年間…」や「…消費支出に占める…の割合（用途分類の年平均1か月）」の形で調査方法を持ったままで、今回の lint は書き出しが違うため拾わない。P-14 が使う beef-consumption-expenditure と beef-consumption-quantity には、検査記録のハッシュを保つために旧 subtitle と同じ句を description に置いてあり、P-14 の次の改訂で文の形の定義に書き直す。apps/remotion の 4 部品 (ChoroplethMapStill・TileGridMapScene・RankingTable・ThumbnailPreview) は `meta.subtitle` だけを属性行に足すので、R2 の item.json を作り直した後は家計調査の動画・サムネイルから県庁所在市の表記が消える。`apps/web/public/search-index.json` は `metrics:regen-derived` でも `preflight:pr` でも作り直されない。
- **完了条件**: 本番の category / survey 一覧のタイトルに「都道府県庁所在市の二人以上世帯の年間…」の括弧書きが出ず、家計調査の ranking 詳細でチャート下に note が表示される。
- **進捗 (2026-11-24・a3c942343)**: 残る 25 指標の subtitle を外して note へ移し、lint を kakei-chousa の全指標へ広げた (旧 subtitle を戻すと error)。残り: ① R2 の item.json の作り直しと本番での確認 (main への反映の後) ② エンゲル係数と情報通信係数 (source.kind: external) は subtitle に同じ定型文が残る。`quick-still.ts` と `apps/admin` の `type-chart-input.ts` が図の「県庁所在市」の表記を subtitle の文面か kakei-chousa で決めているので、note でも判定するように直してから外す。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 (作り直せる生成物)。理由: 納豆で作り直し済み・残りは全体
- **本番の確認は済み (2026-11-30・deploy run 46363940940 と sync-snapshots run 46369355018 の後)**: `/category/economy` と `/survey/kakei-chousa` の HTML に「都道府県庁所在市の二人以上世帯の…」の括弧書きは 0 件で、`/ranking/natto-consumption-expenditure` には note (「県全体の値ではない」) が出ている。**残りは 2 つ**: ① `data/metrics/engel-coefficient.ts`・`information-communication-coefficient.ts` (external) の subtitle に定型文が残っている。`quick-still.ts` と admin の `type-chart-input.ts` の県庁所在市の判定を note でもできるようにしてから外す ② `getSidebarDetail` の包含判定と `classifyRankingSubtitle` を縮めるかを決める

### [GEO-UIUX-SPEED-01] Geo ページの UI/UX と表示速度を見直す
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-09-27] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: 統合元の全文の復元 (`git show 47aa651d1^`)

操作のしやすさと表示速度の両方を実測してから直す。（出典: 2026-09-24 の手書きメモ・vault dairy/2026-09-24）
- **統合 (2026-10-26 オーナー判断): `GEO-UI-READABILITY-01`** 地域分析 (Geo) のページで表・数値・用語が読者に読めない箇所を直す
  - **本文の欠け (2026-11-13 確認)**: この統合のコミットで、元カード 16 行のうち 13 行 (字下げした続きの行と番号付きの手順) が落ちた。着手の前に `git show 47aa651d1^:.claude/todo/backlog.md` で `[GEO-UI-READABILITY-01]` の全文を読み、今の実装と突き合わせて残りを決める。
  - **完了条件**: 上の高・中の項目が直り、`/geo` 系の代表 5 ページを 390 / 768 / 1440px で撮影して確認する。
  - **残り**: ① 小数 4 桁の人口 (「1,203,780.9571人」) は、`GeoLandslideAudit` の保存則の検証表と地図ポップアップにある。検証表は
- **進捗 (2026-11-25・29b07bebc)**: 土砂災害と豪雪の地図のポップアップで、2020 年基準人口の小数 4 桁を整数表示にした (保存則の検証表はそのまま)。

### [ESTAT-TABLE-SNAPSHOTS-01] e-Stat の表の写しを全表へ広げ、旧経路と直書きの許可を消す
タグ: [データ] [種類:改善] [実行:対話] [起票:2026-11-15] [領域:データ] [進行中]
- **2026-11-30 の棚卸し**: 次の 1 段: agricultural-output のテストの写しの読み込みの mock

- **観測 (2026-11-15・別セッションの週次作業から)**: Develop Quality Gate が c85207fb8 (03:50) と da5ca7bf7 (04:00) で連続して落ちた。c243935dc (01:43) までは成功。落ちたのは `packages/data-configs/src/__tests__/agricultural-output-entity-source.test.ts` の 2 件で、1 件目は `ok: true, rows: 1` を期待して `ok: false, message: "R2 authentication unavailable (S3 or wrangler login required)"` を受け取り、2 件目は `result.rows` が undefined だった。間の差分には `224e1ae48` (写しの 18 表を verified に) が入る。[仮説] 農業産出額の表が verified になり、`processOne` が e-Stat の mock でなく R2 の写しを読みに行くようになった。再現 (CI のログで観測。ローカルでは未確認): `npx vitest run packages/data-configs/src/__tests__/agricultural-output-entity-source.test.ts`。次: テストで写しの読み込みを mock するか、写しの経路をテストの環境で切る。
- **再観測 (2026-11-24)**: 同じテストは手元 (R2 の認証あり) で 5 件とも通り、Develop Quality Gate も 4a0324486 で success。認証の無い CI で再び落ちるかは未確認なので、上の「次」の mock は残す。
- **済み (2026-11-15・`596cd0ed1`)**: 表の写し 118 表 (verified 106・pushed 12) を非公開 R2 `estat-tables/` に置き、台帳 `data/estat/table-snapshots.json` で管理。
- **残り**: ① 家計調査と市区町村の表を取り込み、一致を確かめて verified にする ② pushed の表を ⑧ のとおり解く ③ カタログに目録の無い 32 表を `meta_stat_codes` に足して取る ④ 全表が verified になったら旧経路 (指標ごとに絞った要求) を消し、`values.json` の `meta.source` を必須にする ⑤ 入口の外の直書き: 2026-11-15 に e-Stat は 69 → 43 ファイル、R2 のキー・接続は 902 → 223 ファイル (記録だけのファイルを対象から外した後は 355 → 223)、地域・年は理由つきの例外 12 件まで縮めた。残りはすべて理由つきの例外 (workflow の shell・テストの期待値・説明文・画像の生成器の指紋・next.config など)。新しい直書きは 3 つの検査 (`check-estat-entrypoint`・`check-r2-entrypoint`・`check-area-year-entrypoint`) が止める ⑥ 指標の自動選択を月次のカタログ更新の後に起動する配線 (いまは手動起動で指標を空にしたときだけ)。 ⑦ **済み (2026-11-15)**: 市区町村の社会・人口統計体系の表 11 件は、オーナー決定で地域でも要求を分けて取った (都道府県を割らない `cdAreaFrom`/`cdAreaTo` の範囲、キー `area=<from>-<to>`。計画は `planTablePartitions` の `areaRanges`)。取得中に e-Stat が STATUS 200・203 (「データベースにアクセス中にエラー…時間をおいてやり直して」) を何度か返し、数分おいて取り直すと通った。取得の共通部品 `ingest-client.ts` はこの STATUS を再試行しないので、まとめて取るときは失敗した表だけを数分後に再実行する。 ⑧ **pushed は 1 表 (2026-11-15)**: 公開中の値が古かった 640 指標を `data-refresh.yml` (run 43667554910、オーナー了承) で作り直し、13 表が一致して verified。補助の表 5 件も目録を取って写し、verified (台帳 167 表: verified 165)。残り: (c) 0000010206 の `employment-insurance-daily-receipt-rate`: 写しから作ると 1975〜1989 年が増え、石川県 1978 年 1,571.4% (=110÷7×100)・1979 年 5,025% (=201÷4×100) が出る。被保険者が数人の年の整数比で、福島県 1994 年 (170÷11) と同じ形の公表値と確かめ、2026-11-15 に形状検査の例外の観測値を 5,025 へ上げた。残り: 次の本番反映の後に `gh workflow run data-refresh.yml --ref main -f metric=employment-insurance-daily-receipt-rate -f dry_run=false` で作り直し (data-refresh は main のコードで動くので、例外の更新が main に入るまで同じ検査で止まる)、`verify-table-snapshot-equivalence.ts --table 0000010206 --mark-verified` で verified にする。 (e) 0003445758 (賃金・verified) は 2026-11-15 の照合で 8 指標の順位だけが公開中の値と違う (値は一致。写しから作ると参考値の県を順位から外し、公開中は 11-14 に main のコードで作った順位)。段 4・5 の変更の前のコードでも同じ結果なので、今日の載せ替えが原因ではない。次の本番反映の後に `data-refresh.yml` で 8 指標を作り直して `--table 0003445758` で再確認する (d) 0004006330 (有効な指標から参照されない) はオーナー承認で削除 (2026-11-15)。台帳から外し、R2 は `r2-maintenance.yml` の `retired-estat-table-0004006330` で消す。
- **完了条件**: 指標の値がすべて写しから作られ、e-Stat を叩くのが表の更新のときだけになり、許可リストが空になっている。

### [DATA-FOOD-SELF-SUFFICIENCY-MAFF-01] 都道府県別食料自給率 (カロリーベース) を農水省の公表値から取り込み、2022 年度以降を足す

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-05] [領域:データ]

- **次**: 取得元を農水省の xlsx に切り替える (`fetcherKey: "manual"` か新しい取得経路)。`.claude/rules/data-provenance-standards.md` の provenance 9 点セットを先に書き、概算値と確定値の区別を年ごとに保持する。SSDS 由来の 2008〜2021 年度と重なる年は値の一致を検査してから置き換える。
- **完了条件**: 2022 年度以降が 47 県そろって R2 に入り、provenance が監査 (`/audit-provenance`) を通り、ランキングページの最新年が更新されている。
- **調べたこと (2026-11-23)**: 農水省の xlsx「平成10年度以降の都道府県別自給率の推移」(https://www.maff.go.jp/j/zyukyu/zikyu_ritu/attach/xls/zikyu_10-7.xlsx) に、カロリーベースと生産額ベースのシートがあり、1998〜2024 年度の全国と 47 県の値が載っている。概算値の印は 2024 年度の見出しだけに付き、それより前は確定値。生産額ベースのシートだけに「令和2・3・4年度は算出に不備があったため修正 (令和7年10月)」の注記がある (カロリーベースが修正の対象かは未確認)。この取得元はオープンデータの台帳 `data/open-data/catalog/datasets.json` に登録されていない。
- **次の手順**: ① オープンデータの台帳にデータセットを登録する (`open-data-curator`)。② 原本を非公開 R2 の写しに保存して取り込み (`packages/ops/src/open-data/ingest-metric.mjs` の `METRIC_KEYS`、`external-metric-ingest.yml`) に載せる (R2 への書き込みは承認)。③ 指標を `source.kind: "external"` に替える前に、SSDS の 2008〜2021 年度と xlsx の値を全県で照らす。
- **進捗 (2026-11-24・bbb4e3922・15cc3a23b)**: 農水省の都道府県別食料自給率 (zikyu_10-7.xlsx、公共データ利用規約 第1.0版) を台帳と取得の recipe に登録し、カロリーベースの 2008〜2021 年度 658 値が公開 R2 の SSDS の値と差 0 件で一致することを確かめた。xlsx は 2022〜2024 年度も 47 県そろう。残りは R2 への投入 (正本の書き込み) とランキングの最新年の更新で、承認の後。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 2008〜2021 年度の 658 値が SSDS と差 0
- **2026-11-30 の確認**: data-refresh では取れない。open-data の経路が要る: (a) `open-data-source-archive.yml` で原本を保存 (b) `ingest-metric.mjs` の METRIC_KEYS に food-self-sufficiency-rate-calorie を足す (c) 指標の source を external に替えて provenance.openData を書く (d) `data/open-data/expansion.json` の calorie-confirmed・calorie-provisional を blocked から planned へ。`external-metric-ingest.yml` は main を checkout するので (b)〜(d) を本番反映してから起動する
- **2026-11-30 準備済み・未取り込み (ローカルブランチ `wave2/data` の c58d43705)**: 農水省の取得元へ切り替え (799 行・公開中の 658 値と差 0)。順に: `open-data-source-archive.yml` (maff-prefecture-food-self-sufficiency) → 本番反映 → `external-metric-ingest.yml -f ingest=food-self-sufficiency` (dry_run が先) → `sync-snapshots` の ranking-items と ranking-values
- **済み (2026-12-02)**: 原典の保存 (`open-data-source-archive.yml`・run 46749018887・private R2 に xlsx 38,202 bytes) → 版の記録を本番へ反映 (PR https://github.com/uruhayato373/stats47/pull/1321) → 取り込み (dry_run run 46760599690 で 799 行・公開値と 658 行一致・PASS、本実行 run 46761042601) → snapshot 同期 (ranking-values・ranking-items)。本番の `/ranking/food-self-sufficiency-rate-calorie` に 2008〜2024 年度が出て、2024 年度の 1 位は北海道 227%。完了条件を満たした。注: 12-01 のデプロイ後の自動取り込みはこの指標を e-Stat の更新へ渡して失敗した (8d583803a で external を除外済み)。

### [DATA-FLOOD-STATS-FILES-01] 水害統計の 9 指標に 2015 年以降を足すかを決める (e-Stat のデータベースは 2014 年まで)

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 表-2 の Excel 1 本を開いて「-」の凡例を確かめる

- 年カバレッジ監査が要拡張候補とする 4 年 (2007・2009・2010・2013) は 44〜46 県しか値の無い年で、値の無い県を 0 として扱ってよいかは確かめていない。
- **次**: ① 2015〜2023 年の都道府県別の値が、どこに (e-Stat のファイル・国交省のページ) どの形で出ているかを確かめる ② 取り込むなら、取得元の切り替え (`fetcherKey: "manual"` か新しい取得経路) と provenance を先に設計する (`DATA-FOOD-SELF-SUFFICIENCY-MAFF-01` と同じ進め方) ③ 公表の「-」が被害なし (0) を意味するかを調査の注記で確かめ、47 県そろわない年の扱いを決める。
- **停止条件**: 「-」の意味を確かめずに 0 で埋めない。R2 への反映はオーナー承認後。
- **完了条件**: 取り込むか見送るかを決め、取り込む場合は 9 指標が公式の最新年まで R2 に入っている。
- **調べたこと (2026-11-23)**: e-Stat の水害統計 (統計コード 00600590) はファイルで年ごとに公表されている (令和5年は 78 ファイル、Excel が主)。令和6年の確報は公表日が未定で、2023 年が最新。国交省の資料に 2014〜2023 年の 47 都道府県別の水害被害額 (平成27年価格・百万円) の PDF 表があり、被害のない県は「0」と書かれ「-」は使われていない (https://www.mlit.go.jp/river/toukei_chousa/kasen_db/pdf/2026/2-4-5.pdf)。ただし e-Stat の Excel の表の名前と「-」の注記は、一覧が動的表示のため取得できず未確認。次は、9 指標それぞれの項目が e-Stat の年ごとの Excel のどの表にあるかを、ブラウザか e-Stat API (getDataCatalog) で確かめる。
- **調べたこと (2026-11-25)**: ① 令和5年 (tstat=000001222080) の都道府県別の表は、表-2 都道府県別水害被害・表-11-1〜3 主要異常気象別・表-15〜18 河川等種類別被害額・表-21〜24 水害原因別・表-31/32 過去10年の被害額 (名目と平成27年価格)。いずれも Excel。令和5年確報の 47 県別被害額 (当年価格) は https://www.mlit.go.jp/report/press/content/001902643.pdf 。③「-」は国交省の PDF 2 本と調査概要の利用上の注意に出てこず、意味は未確認。**取り込み設計の注意**: 価格基準が 2 通りある (令和5年の秋田は平成27年価格 149,236 百万円、当年価格 158,593 百万円)。次: 表-2 の Excel を 1 本開いて「-」の有無と凡例を確かめる (e-Stat のダウンロード)。
- **2026-11-30 (`wave2/data` の 9459a7f2e・未取り込み)**: 2015〜2023 年の表-2 に「-」も空欄も無いことを確認した。取り込むか (推奨は取り込み) と、2014 年以前を e-Stat のまま残すかの判断が要る

### [DATA-ROAD-LENGTH-SOURCE-01] 道路統計年報の 10 指標を最新の年報まで取り、年の表記を時点に合わせる

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-21] [領域:データ]

- **年の表記**: 配信は「2023 年度」と表示し、`road-total-length-with-expressway` は「3月31日現在」と注記している。この 2 つを合わせて読むと 2024 年 3 月 31 日の値に見えるが、実際は 2023 年 3 月 31 日の値である。
- **次**: ① 道路統計年報 2025 年版 (表 2 道路現況総括表・表 3 道路実延長内訳の総括表など。国交省のページは xlsx だけ) から 2024 年 3 月 31 日時点の都道府県別の値を取り込むか、SSDS の次の更新を待つかを決める。取り込むなら取得元の切り替えと provenance を先に設計し (`DATA-FOOD-SELF-SUFFICIENCY-MAFF-01` と同じ進め方)、SSDS と重なる年は値の一致を検査する ② 年の表記を時点に合わせるか (例: 「2023 年 3 月 31 日現在」)、注記を直すかをオーナーが決める。10 指標と SEO タイトルに効くので一括で行う。
- **停止条件**: 年の表記は、オーナーが決めるまで変えない。R2 への反映はオーナー承認後。
- **完了条件**: 10 指標が最新の年報の時点まで R2 に入るか、待つと決めて理由が書かれている。年の表記が時点と食い違わない。
- **2026-11-30 オーナー判断 (判断表)**: 取り込む。理由: 年がずれて見えている・自給率と同じ手順
- **2026-11-30 判断待ち (`wave2/data` の 59e086d8c・取り込まず)**: 道路統計年報と公開値 (社会・人口統計体系) が同じ時点で一致しない (10 指標中 8 指標が 1〜5 県違う)。選択肢: (a) 社会・人口統計体系の更新を待つ (推奨) (b) 一致する 2 指標だけ取り込む (c) 年報へ寄せる

### [YEARS-DOWNSTREAM-FOLLOW-01] 指標の年が増えたあと、AI 解説・ブログ・計算型 metric・年固定の比較カードが古い年のまま残るのを直す
タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-07] [領域:サイト]
- **2026-11-30 の棚卸し**: 次の 1 段: (a) chicken の再審査

- **済み (2026-11-14・`c110c707a`・`d0f6a692b`・`23309bd7a`)**: 古い年のままの記事 8 本 (米の消費量・製造品出荷額・ペットフード・エアコン・ティッシュ・消費支出・パンと米・かき) を最新年へ取り直し、critic PASS で送り箱に置いた。
- **残り**: (a) `chicken-consumption-quantity` は「宮崎は最多になった年が無い」に期間を足して再審査する (実際は 2011 年に 1 位)。(b) `food-trio-prefecture-map` は 2025 年に前提が崩れた (豆腐の 1 位は富山、宮城の焼酎は 40 位) ので結論から書き直す。(c) `automotive-industry-transformation-map` (表示 14,289) の推移図を 2024 年まで手で延ばす。(d) refresh の対象外の図 (derived・estat・authored) を持つ記事約 7 本 (manufacturing-aichi-dominance・manufacturing-productivity・pharma-medical-device-production-map・welfare-expenses-squeeze・prefectural-debt-future-burden・library-museum-cultural-capital・local-tax-regional-gap) は図を手で取り直す。(e) 一覧の残り約 150 本を 15〜20 本ずつ処理する (1 本あたり critic 2 回)。(f) 例外 5 種 (healthy-life-expectancy-male-female-gap・physical-therapist-annual-income-prefecture-gap・dairy-cattle-count・it-industry-concentration・手順解説)。(g) `per-capita-income-gap` は 2020 年のデータで、quality-gate が止める「## データ出典」節を持ったまま公開されている。最低賃金の 2 本は 2024 年度のまま (BLOG-DUPLICATE-AUDIT-01 の差別化と同時に直す)。③ の年が 1 年だけのカードは `THEME-SINGLE-YEAR-CARDS-01` で扱う。
- **完了条件**: 新しい年が R2 に入った翌週に、AI 解説が作り直しの対象になり、古い年の記事が一覧とキューに出て、計算型のランキングとテーマの比較カードが新しい年を描く。加えて、一覧の件数が週次で減っていく。

### [GEO-LOW-ELEV-MANIFEST-SHA-01] 標高の低い土地の Geo 分析の manifest が SHA 照合の対象外になっている
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run -s geo:audit-low-elevation] [起票:2026-10-08] [領域:データ]

- **済み (2026-11-14・`1a11afa5f`)**: 原因は、生成器 js_canonical が整数風キー ('10000' 以降) を Python の sorted 順 ('01000' 先頭) のまま書き、manifest の populationByArea が JSON.stringify と違うバイト列になることでした。
- **残り (原典の取得と R2)**: 生成器を変えたので `definitionSha256` が変わった。再生成 (原典のダウンロードが要る) と R2 への反映が済むまで、`npm run geo:audit-low-elevation` は「生成スクリプトが変更されている」で止まる (この監査は CI に配線されておらず、公開前に手で回す)。
- **完了条件**: 再生成した実物で監査が通り、R2 に反映されている。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き。理由: 生成器の変更で監査が止まっている

### [CI-SKIPCI-HEAD-BLOCKS-PR-01] 自動コミットが develop の先頭に積まれるたびに develop→main の PR の必須検査が外れる

タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-09] [領域:管理]

- **事象 (2026-10-09)**: PR #1113 で、検査中に blog-auto-publish の outbox 掃除と、cloudflare・psi の日次計測の commit-back (いずれも skip-ci 指定) が
- **次**: ① commit-back が先頭になったら同じ head で必須検査を起動し直す workflow ② 必須検査を直前の非 skip-ci コミットの結果で満たす判定
  ③ commit-back を別ブランチへ集める、のどれを採るかを決める。
- **観測 (2026-11-18・PR #1285)**: 実コミット ac934b6b9 の PR 検査は全件 pass したが、AI 解説の日次出力 236540d33 (github-actions[bot] が GITHUB_TOKEN で push、skip-ci 指定) が先頭を取って BLOCKED。 (参照: #1282)
- **完了条件**: commit-back が先頭に積まれても、手で push し直さずに develop→main の PR をマージできる。
- **2026-11-30 オーナー判断 (判断表)**: 同じ head で必須検査を再起動。理由: PR #1113・#1285 で BLOCKED

### [JAPAN-METRIC-UNIT-AND-RATIO-01] /japan で意味を持たない昼夜間人口比率と、合計特殊出生率の単位「人」を直す

タグ: [コンテンツ品質] [種類:不具合] [実行:対話] [起票:2026-10-09] [領域:データ] [待ち:承認]

- **済み (2026-10-21)**: 昼夜間人口比率は全国値が常に 100 なので `japan-catalog.ts` から外し、`placement-decisions.json` に rejected で記録した (市区町村のカタログには残す)。
- **残り**: 合計特殊出生率 (`data/metrics/total-fertility-rate.ts`) の unit が「人」だが e-Stat の単位は「‐」(単位なし) で、全国時系列の生成器 (`build-japan-series.ts`) がプレースホルダの単位を安全側で拒否する。表示単位を決める必要がある (「人」のまま生成器に単位なしとの対応を宣言するか、単位を表示しない形にするか)。**オーナーの判断待ち**。決まったら /japan に載せ直す (placement-decisions の blocked 行を消す)。R2 に残る `app/japan/day-time-population-ratio/series.json` の削除は R2 の保持ポリシーの手順で別に行う。
- **完了条件**: 上の 2 件が直り、/japan に意味のない系列が残っていない。
- **2026-11-30 オーナー判断 (判断表)**: 単位を出さない。理由: e-Stat の単位は「‐」
- **2026-11-30 (b922bd2c8)**: コードは直した (dry-run で 40 行・単位は空)。順に: ① main へ反映 (いまの本番コードは空の単位で図が落ちる) ② `data-refresh.yml -f metric=total-fertility-rate` ③ `generate-japan-series.ts --metric total-fertility-rate --source-mode official` と `app/japan/total-fertility-rate/` の push ④ `r2-maintenance.yml` の `retired-japan-day-time-population-ratio` を dry-run → 承認後に削除

### [BLOG-DATA-EXEC-CODE-RULE-01] ブログの data/ に再現用の実行コードを置いてよいかを決めて規約に書く

タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [起票:2026-10-09] [領域:サイト] [待ち:判断]

- **観測 (2026-10-09)**: `household-structure-daytime-population-gap/data/sensitivity-calc.mjs` が、本文の追加計算 (除外ごとの相関・偏相関・乱数の種) を再現するために置かれた。
- **判断すること**: data/ に置くのは JSON の中間結果だけにするか、実行コードも許すか。許すなら置き方 (名前・R2 へ上げるか) を決める。
- **完了条件**: `blog-data-schema.md` に置き方が書かれている。
- **2026-11-30 オーナー判断 (判断表)**: JSON だけ。理由: 例は 1 件だけ

### [DATA-DV-CONSULTATIONS-01] 配偶者暴力相談支援センターの相談件数を都道府県の指標にする (人口 10 万人当たり)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-23] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 県の行の設置主体の確認

- **経緯**: 新聞記事から拾った統計ネタ 3 件 (`DATA-SOURCE-NEWS-TOPICS-01`、2026-10-10 起票) を 2026-11-23 に仕分けた。国勢調査の確定値は X に投稿済み。日銀短観の業況判断 DI は見送った (支店ごとに対象地域が 1 県・複数県・地域ブロックとまちまちで 47 県がそろう公式の値が無く、日銀自身が支店間の水準の比較は適当でないと書いている。https://www.boj.or.jp/statistics/outline/exp/tk/faqtk06.htm)。残った DV 相談をこのカードにした。
- **事実 (2026-11-23)**: 内閣府男女共同参画局の「配偶者暴力相談支援センターにおける相談件数等」に、全国と 47 都道府県の相談件数・センター数の表がある (令和6年度: 全国 317 か所・127,796 件。https://www.gender.go.jp/policy/no_violence/e-vaw/data/pdf/2024soudan.pdf)。年度ごとの PDF で、2011・2020・2022〜2024 年度の URL を確かめた。県の行が県内の全センター (県と市町村の設置) の合計かは PDF に明記が無い。`/ranking/domestic-violence-consultations` は無い (404)。
- **次**: ① 年度ごとの PDF の県別の表の列がそろうかを確かめる。② 県の行の定義 (設置主体の合計か) を確かめる。③ オープンデータの台帳に登録し、人口 10 万人当たりの計算型の指標と合わせて作る (`data-provenance-standards.md` の 9 点セット)。
- **停止条件**: 相談件数は相談窓口の数と周知に左右される。県の比較で「DV が多い県」と書かない (指標の note に書く)。
- **完了条件**: 3 年度以上の 47 県の値が R2 に入り、ランキングページが公開されている。
- **進捗 (2026-11-25・64940742a)**: 内閣府の PDF (令和 4〜6 年度) から 47 県の施設数と相談件数を抜くパーサ `parse-dv-consultations.mjs` を足した (47 県の和が全国と一致。令和 6 年度は 317 か所・127,796 件)。県の行が県設置だけか市町村設置を含むかは PDF から読めない。残り: 設置主体の確認、取り込み、人口 10 万人当たりの指標、R2 への投入と公開。

### [SSOT-CONSOLIDATION-REST-01] 2026-10-06 の定数集約で見送った重複を、挙動の差を解消してから寄せる

タグ: [インフラ・計測] [種類:改善] [実行:対話] [起票:2026-10-06] [領域:管理] [待ち:判断]

- **背景**: 2026-10-06 (`77ba6e36a`・`eef2a0a1a`・`0098430a1`) にサイト識別子・都道府県コード・e-Stat URL などの直書き約 470 ファイルを正本参照へ置き換えた。
- **候補 (上ほど優先)**:
  1. Windows で別の Playwright profile を読む可能性がある絶対パス直書き: `.claude/skills/sns/publish-x/check-x-scheduled.ts`・`.claude/skills/sns/update-x-profile/update-x-profile.cjs` (publish-x と profile を共有するため見送った)。
  2. 県名の短縮処理: `@stats47/area` の `prefectureShortName` へ寄せた (北海道は落とさない)。残りは単一実装の検査 `packages/area/src/utils/__tests__/prefecture-short-name-single-impl.test.ts` の許可リスト 6 件 (縮小のみ。`packages/svg-builder/src/charts/bar-chart.ts:192` は北海道を「北海」にする) と、TS の正本を import できない `.claude/scripts` の .mjs 18 ファイル。
  3. スクリプトの小さな重複ヘルパー: JST 変換 27、getArg 52、fetchText 20、dotenv 読み込み 27、ブラウザ起動引数 16 (ISO 週は `SCRIPT-ISO-WEEK-UNIFY-01`、Google API の認証は `SCRIPT-GOOGLE-CLIENT-UNIFY-01`)。挙動の差を一覧にしてから共通化するか決める。
  4. データ表の重複: 県庁所在地の座標 3 か所 (精度差)、8・10 区分の地方区分。databook のカテゴリ名と migration-flow の FocusFile 変換は寄せ、港湾は 2026-11-11 に ges の写しを消して台帳 `areas.ports` を読む形にした (配布済みの xlsx は再生成していない)。
  5. remotion の一部・ges・migration-flow は `@stats47/area` などを依存に持たず県リスト等を再定義している (svg-builder と product-factory は宣言済み)。依存を足すか (package-lock の更新を伴う) を決める。
- **2026-10-26 の変更で未確認のもの**: 調査名は解決時にマスタ (`surveys.master`) で上書きしているが、`build-estat-provenance.ts` の出力に旧表記が残る。Kindle の単位検査 (`content-invariants.ts`) を `parseUnit` に変えたあと、既存の版の `verify-epub` は再実行していない。remotion の `shared/utils/choropleth.ts` と `features/geo-x/GeoInsightCard.tsx` は 5 桁の市区町村コードを県コードに寄せるようになったので、次にこの 2 つで画像を作るときに前の版と目視で比べる。
- **trigger**: 上のどれかを触る改修が入るとき、または同じ値の不一致で不具合が出たとき。
- **停止条件**: 寄せると出力 (表示文言・ファイル名・URL・画像ハッシュ) が変わるものは、変えてよいとオーナーが決めるまで寄せない。
- **完了条件**: 候補ごとに「正本へ寄せた」か「寄せない理由を正本の近くに書いた」かが決まっている。
- **2026-11-30 オーナー判断 (判断表)**: 候補 1 から順に。理由: 候補 1 は出力不変

### [CHART-SOURCE-DERIVE-01] 図ごとの出典 (ブログの `<data-source>` タグ・機能別 ChartFooter の固定値) をデータから導出する

タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-09-25] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 食い違い 63 件の是正と配線

- **背景**: 2026-09-25 にページ末尾の出典は `DataSourceList` でデータ由来に統一したが、図ごとの出典は手書き・固定値が残る。
- **次**: ① `<data-source>` タグの label/url を、同じ図の source.json から導出した出典と突き合わせ、食い違い・リンク切れを一覧化する。
  ② 図の直下の出典を source.json から自動表示する (タグを使わない) か、タグを残すなら監査に載せるかを決めて実装する。
  ③ 機能別の固定値を metric config / attribution 由来に置き換える。④ 系譜 URL の到達性を定期監査に入れるか検討する。
- **trigger**: 出典リンク切れ・誤表記の指摘、または図の出典の書式を変えるとき。
- **完了条件**: 図ごとの出典がデータから導出され、手書きの出典 URL が監査対象になっている。
- **進捗 (2026-11-25・722e81e15)**: ① の突き合わせスクリプトを足した。公開記事の data-source タグ 246 件のうち 63 件が食い違う (名前 28・URL 36・リンク切れ 1。リンク切れは通信失敗で本物か未確認)。照らす先は記事全体の導出出典で、図 1 枚ごとではない。スクリプトはまだどの skill・workflow からも呼ばれていない。テストは配線済みの detection テストに同居させた (`packages/ops/src/blog/lint/__tests__/` に新しいファイルを足すと `check-workspace-contract` が package.json か workflow への配線を求めるため)。②で入口を決めるときに独立ファイルへ分けて配線する。残り: 63 件の是正、②〜④。

### [BLOG-MUNI-SOURCE-LINK-01] ブログの図の直下カードから市区町村ランキングへ張れない
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-23] [領域:サイト]

- **済 (2026-10-28)**: 構造検査 (`article-structure-lint.mjs`) が `/municipalities/ranking/<key>` と `/<県コード>` を図のカードとして数え、`RankingLinkCard` は市区町村の href でリンクだけを出す (テストで固定)。
- **残り**: `municipality-population-change-census-2025` の図のカード (今は `/ranking/<key>` と「あわせて見る」のテキストリンクで代用) を市区町村版へ差し替えて公開し、本番で確かめる (公開は承認が要る)。存在しないキーの検出は `BLOG-MUNI-LINK-LINT-01`。
- **完了条件**: 市区町村の図の直下に市区町村ランキングのカードを置いた記事が quality-gate を通り、本番でカードが市区町村ランキングへ移る。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: 公開・R2 正本の上書き。理由: 検査と部品は対応済み

### [MUNI-AI-CONTENT-EXPAND-01] 市区町村ランキングの解説を需要のある指標へ広げ、監査の穴を 2 つ塞ぐ
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-22] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 上位 3 指標の解説の生成

- **前提**: 試験 1 指標 (`census-population-change-rate-5y`) で、本文 → 配信値での監査 → critic → ページ描画の経路ができた (`MUNI-AI-CONTENT-01`)。
- **次**: ① GSC で表示回数の多い市区町村ランキング (W41 で 65 URL) から上位 10 指標を選んで書く。1 指標ごとに `generate-municipality-ranking.ts --key <key>` で `"aiContent": "written"` を確かめ、critic を通す。② 監査に足す: 増減率・割合の指標で FAQ の質問が「最も増えた/減った」のように率を言わない形を止める (2026-10-22 の critic が試験版で指摘した型。率の指標の全件に出うる)。③ 原発事故・地震など配信値に無い外部の事実は監査が検証できない。書いてよい事実を出典付きで限るか、critic の確認項目として固定する。
- **停止条件**: 表示を受けているのに解説を足した指標の CTR・掲載順位が `[MUNI-SSDS-EXPANSION-01]` の基準 (2026-11-22 判定) より悪化したら、広げるのを止めて原因を確かめる。
- **完了条件**: 10 指標の解説が本番に表示され、②の検査がテストで固定されている。
- **進捗 (2026-11-25・64e390dda)**: ② 率・割合の指標で、率の語なしに増減や多寡を聞く FAQ の質問を blocker にした (公開中の 1 件は通過)。残り: ① 上位 10 指標の解説、配信値に無い外部の事実を検証できない穴。

### [BUILD-PERF-PHASE34] CI cacheと型検査重複の実験

タグ: [種類:改善] [実行:対話] [起票:2026-07-12] [領域:管理]
- **2026-11-30 の棚卸し**: 次の 1 段: job ごとの壁時間の計測

- **owner**: Claude Code
- **状態**: 未完了範囲はCIのbuild成果物再利用・変更種別ごとの検査分岐・短縮効果の実測。型検査の必須性を維持し、同一入力で合格したローカル検査は変更理由がなければ繰り返さない。
- **trigger**: 1本のPRで現行build jobの壁時間とcache sizeを測れるとき。
- **実測根拠（2026-09-13）**: PR964のCIはStatic Gates 533秒・Full E2E 522秒・Build Check 309秒の並行実行で、テストmatrixだけの修正でも全体build・型・unit・E2Eが再実行された。
- **次（実行順）**: ①jobごとの依存導入・build・検査・cache復元/保存の壁時間を測る。②コード・lockfile・生成設定・データmanifestの組を固定し、同じ入力の検証済みbuildを後続jobで再利用できるか試す。③アプリ変更、テスト変更、運用記録だけの変更に応じたrequired checksを設計し、無関係な全体buildの繰り返しを減らす。④同じscopeの前後時間と費用を比較する。公開R2を候補コードへ組み合わせるE2Eでは、カタログ変更の公開前後で期待値がずれるケースを別途検出する。
- **停止条件**: restore/save込みで短縮しない、cacheが過大、または検査を弱める場合は採用しない。
- **完了条件**: 変更種別ごとに必要な検査が必ず実行され、入力変更時のcache失効と失敗伝播を確認する。復元/保存込みの同条件比較で短縮が実測されるまで高速化完了とはしない。今回のリリースへCI構成変更を追加しない。

### [REFERENCE-METRIC-FOLLOWUP-01] 参考文献由来の指標の追補 (熱中症の人口当たり・男女比の 2025 年国勢調査)

タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-08] [領域:データ]

- **内容**: ① `heatstroke-deaths` は実数のみ。人口 10 万人当たりの計算型 metric (`fetcherKey: calculated`) を足すと県の比較に使える。② `sex-ratio-age-20-39` は 2015・2020 年のみ。2025 年国勢調査の 5 歳階級別人口が公表されたら年を足す (`.claude/scripts/data/fetch-census-sex-ratio-20-39.mjs`)。
- **trigger**: ①は熱中症を扱う記事やテーマを作るとき。②は 2025 年国勢調査の年齢別確定値の公表時。
- **完了条件**: それぞれ指標が R2 に反映され、ランキングページで確認できる。
- **棚卸し (2026-11-22)**: ① の `heatstroke-deaths-per-100k` (人口 10 万人当たり。calculated・`isActive:false`) を足した (`metrics:check` 通過、dry-run で 12 年 564 行)。残りは main に入ったあと calculated-stats で値を R2 に上げてから `isActive:true` にすること。② の 2025 年国勢調査の男女比は公表待ち。
- **2026-11-30 オーナー承認 (判断表・全部承認)**: 進める。外へ出るもの: R2 正本の上書き・公開。理由: dry-run で 564 行・検査通過
- **2026-11-30 の確認**: heatstroke-deaths-per-100k の値は公開 R2 に 2013〜2024 年・564 行がある (11-27)。残りは isActive を true にして公開の経路 (ranking-items・KNOWN・本番確認) を通すこと。計算型なので data-refresh では作られない

### [SITE-RENEWAL-01] サイトをリニューアルする（Claude Design で検討した案を形にする）
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-10-19] [領域:サイト] [待ち:判断]

Claude Design で検討済みの案がある。着手時に案の所在と範囲（トップ・一覧・詳細のどこまで変えるか）を決める。（出典: obsidian の TODO マスタ ^t-0004 から移管・2026-10-19）
- **統合 (2026-10-26 オーナー判断)**: `BRAND-IMAGE-01` (色・トーン・見た目の約束を決める。)
- **2026-10-26 追記 (配線監査・旧 BRAND-IMAGE-01 の論点)**: ブランドの主色が媒体で 2 つある。サイトの OGP は `apps/web/src/features/ogp/brand.ts` の `#304BC6`、動画は `apps/remotion/src/shared/themes/brand.ts` の `#1E40AF`。
  色を決めたら、片方を packages に移してもう片方が import する (どちらを正にするかはこのカードで決める)。

### [AUTHOR-PROFILE-UPDATE-01] 著者プロフィールを「土木系公務員退職者」に更新する
タグ: [コンテンツ品質] [種類:改善] [実行:対話] [起票:2026-10-19] [領域:サイト] [待ち:判断]

サイト・note・SNS の著者紹介の文言を揃える。経歴の書き方は本人に確認してから変える。（出典: obsidian の TODO マスタ ^t-0006 から移管・2026-10-19）

### [LOCAL-DATA-CLEANUP-01] 手元データの期限切れ（.local）を片付ける
タグ: [インフラ・計測] [種類:改善] [実行:対話] [検証:npm run check-local-data] [起票:2026-10-19] [領域:管理]

方針は `.claude/shared-policy/LOCAL-DATA.md`。

- **済み (2026-11-23)**: 申告 `.claude/shared-policy/local-data.json` に区分を足した。ビルドとテストの生成物・キャッシュ (`.wrangler`・`coverage`・`.husky/_`・テストの比較画像・`.local/muni-data-products/_cache` 1.1GB・`.local/r2-manifest`・`data/` の追跡外の写し) は再生成できるもの、エディタの設定は端末固有、`.env.local` と直下の `stats47-*.json` (GCP のサービスアカウントの鍵。git の追跡外) は秘密の値、各アプリの `.local/` は作業中の置き場にした。申告外は 89 件 → 11 件、上限超えは 583 件 → 241 件。
- **残り (オーナー判断)**:
  ① 済み (2026-11-23・オーナー承認): リポジトリ直下の `private/tmp/claude-501/...` (過去のセッションの試作の JSON・268KB) を消し、申告外は 0 件になった。
  ② 上限 60 日を過ぎた 241 件の内訳: `.local/authenticated-measurement` 123 件 (ログイン計測の生の記録。記録は週次で `data/` に残る)・`.local/image-staging` 72 件 (商品画像の下書き)・`.local/kindle-listing-revisions` 24 件・`.local/selection-backfill` 10 件・`.local/blog-imagegen` 6 件・`.local/authenticated-ci-public` 5 件・`.local/geo-content-pipeline` 1 件。採用した画像があれば Google Drive (`drive-archive.mjs`) へ移してから消す。
- **完了条件**: `npm run check-local-data` の申告外と上限超えが 0 件。
- **2026-11-30 オーナー判断 (判断表)**: 退避後に削除。理由: 記録は data/ に残る

### [BLOG-MUNI-SERIES-01] 市区町村データの解説記事を連載にする (国勢調査 2025 の人口増減から)
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-21] [領域:データ]
- **2026-11-30 の棚卸し**: 次の 1 段: 1 本目の原稿を別ブランチで作る

- **根拠**: GSC 2026-W41 (rolling28d) で市区町村ランキングは 448 clicks / 4,686 imp・CTR 9.56% だが、市区町村ランキング ↔ ブログの
  サイト内移動は週 3 件 / 1 件しかない。「◯◯市 人口」の検索語は 1,840 imp・CTR 0.11% (`MUNI-PAGE-SEO-01`)。
  記事が市区町村の指標を使えば、記事のデータ欄・市区町村ランキング・市区町村ページの関連記事に自動で載る (回遊は `sameMetric` / `explains`)。
- **題材の候補 (データは公開済み)**: ① 2020→2025 年に人口が最も減った・増えた市区町村 (珠洲市 -34.6%・輪島市 -28.3%・大熊町 +81.0%。
  `census-population-change-rate-5y`) ② 東京 23 区の比較 (課税所得・転入超過・高齢化。23 区の公開は 2026-10-21) ③ 市区町村の財政力と
  地方債 (`fiscal-strength-index` ほか地方財政テーマの 19 指標)。
- **次**: 型は `blog-quality-standards.md` のアーキタイプから選び、article-writer → blog-critic (PASS 必須) で 1 本目を作る。
  記事の `rankingRefs` に市区町村ランキングと同じ key を入れる (回遊の結線はこれだけで足りる)。
- **禁止・承認境界**: `contents/blog/` を develop へ push すると自動公開が走るので、原稿は別ブランチに置き、公開はオーナーの承認後。
- **完了条件**: 1 本目が公開され、市区町村ランキングの「同じ指標のランキング・記事・テーマ」に出ることを本番で確かめる。

### [X-BOOKMARKS-FOLLOWUP-01] X のブックマークで採用 (adopt) にした切り口・道具・見せ方の受け皿
タグ: [コンテンツ・SNS] [種類:改善] [実行:対話] [検証:npm run check-datasets] [起票:2026-12-10] [領域:サイト]

- **出どころ**: 台帳 `x.bookmarks` (`data/x-bookmarks/bookmarks.json`) の `verdict: "adopt"` で、`destination.id` がこのカードの行。原本は Drive `stats47/Xブックマーク/` (手順 `.claude/skills/sns/x-bookmarks/SKILL.md`)。画像・本文は流用せず、一次資料から作り直す。
- **データ源 (open-data-curator が `open-data.datasets` へ足すか判断)**: 不動産情報ライブラリの内水浸水想定区域と API 更新 (2125462386664763522)・気象庁の約 1,700 地点 150 年分の観測の Parquet 版、一次は気象庁 (2125499455478939881)・国土数値情報の鉄道時系列 N05 (1283578572905435137)・KSJ Browser (QGIS から国土数値情報を直接追加する道具、2116078252167246294)。
- **記事・テーマの切り口 (blog-seo-strategist / theme-designer)**: 49 指標で似た自治体を色で示す (2126627832680075610)・日本人減でも外国人増で人口が増える区 (2040699757740609695)・国勢調査 2025 の人口減少率 (2112655343776063516)・通勤手段 1 位で分かるクルマ社会と電車社会の境 (1208349153006252035)・家計構造調査の費目別の比重 (2079543651592753605)・パーソントリップ調査の駅の来訪目的 (2093852038497243268)・女性が男性より多い市区町村、buzz-map の案 `female-majority-muni` と同じ (2076182007328248154)。 2026-12-10 の確認: 人口減少率・外国人・女性多数は公開済みの記事が既にある。通勤手段は `commute-car-train-share-prefecture-gap`、費目の比重は `housing-budget-share-kakei-prefecture-gap` として書き、critic PASS で送り箱に `published: false` のまま置いた (公開は未判断)。パーソントリップと似た自治体は stats47 にデータか機能が無く未着手。
- **見せ方 (chart-component-builder / sns-renderer)**: サンキー図で選んだ流れだけ色を付ける (2116406769224445981)・交通量を線の太さで描く鉄道地図 (2116319481853309068)・鉄道網の年次の変遷 (1283386187240009728)・鉄道・高速・空港の整備史の年次アニメ (2076861742135775368)。
- **道具・手法 (開発)**: Anthropic の Frontend Design スキル (2116337353904288234)・無料の SEO 監査ツール SEOnaut (2112735477023605138)・Claude Code のセキュリティプラグイン (2059771642172350485)・Claude Code の設定を見直して費用を下げる手順 (2059816987086533030)。
- **完了条件**: 各行が担当の台帳 (企画・データ源・部品) に入るか、採らないと決めて台帳の行を `reference` に直す。毎週の新しい adopt はこのカードに 1 行足す。

### [THEME-REDESIGN-FOLLOWUP-01] テーマのページの作り直し (少子高齢化の見本) で残したことと、見本の承認後の段 2〜4
タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-12-12]

- **前提**: 計画は「先に 1 テーマを作り切り、基準をそこから取り出す」。少子高齢化 (`data/themes/catalogs/aging-society.json`) を 7 章から 4 章にし、共通部品 (タイルの期間・順位の並べ方・ピラミッドの目盛り・固定の章の帯・FAQ の 1 本化) を直した。東京都のページは 1280px で高さ 7,910→5,674px、h2 14→9。develop にあり本番には出していない。
- **段 2 は済み (2026-12-12)**: ページの契約 `data/themes/viewpoints/page-contract.json`、`validate:catalog` の `[page-sections]`・`[page-section-groups]`・`[page-section-charts]`・`[page-section-tiles]` (今の超過 10・89・29・31 件を warning baseline で止めた。期限 2027-03-31)、`measure-theme-weight.mjs` の `too-tall`、agent `theme-critic` (opus / high)、テーマ担当 5 体の effort、`ask-notebooklm.mjs` への契約とダッシュボード研究の受け渡し、調査スキルの Codex の第 2 案。
- **段 3 の 1 週目は済み (2026-12-12)**: 地域交通・漁業・暮らしと住まいを契約の範囲に収めた (`[page-*]` の baseline を 10/29/89/31 から 9/27/84/27 へ下げた)。暮らしと住まいの県のページは 1280px 幅で 6,496px と上限 6,500px の際にある。
- **段 3 の 2 週目も済み (2026-12-12)**: 物流・地域経済・製造業・労働と賃金を契約の範囲に収めた (baseline 8/25/79/26)。tourism は超過 0・高さも上限内なので触っていない。製造業の東京都のページで、埋め込みの「工場立地に伴う設備投資」が東京都 0 を表として出し、工場立地敷地面積のカードが描かれない (作り直し前から。値の無い県で節ごと出さないかを確かめる)。
- **段 3 の 3 週目も済み (2026-12-12)**: 人口動態・物価・道路・津波・保育を契約の範囲に収めた (baseline 6/19/71/24)。道路のページの高速道路の変遷はオーナーの決定 (2026-12-12) で地図の埋め込みから変遷のページへのリンクに替えた (7,318→3,665px)。地図は無くなったが、道路は広告なしのまま置く (2026-12-12 オーナー決定。`ad-free-paths.ts` の `AD_FREE_THEME_KEYS`)。
- **段 3 の 4 週目も済み (2026-12-12)**: 教育・文化 (8→5 章)・起業と開廃業・地方財政 (8→5 章)・鉄道・スポーツを契約の範囲に収めた (baseline 4/16/58/20)。高さを収めるため、教育・文化の文化財の所在地の地図の埋め込みと、地方財政の歳出の構成の章 (`candidate-122`。財政の流れの埋め込みと重なる) を外した。P-04・P-06 の章の参照は残った章へ移した。地方財政の全国のページは数値タイルを出せる指標が無く `few-tiles-available` が残る。残り: portfolio.json の表示回数順に次のテーマ。
- **段 3 の 5 週目も済み (2026-12-12)**: 情報通信業・土砂災害・自治体DX・農業の生産力・医療・健康を契約の範囲に収めた (baseline 3/12/46/18)。医療・健康は 13 章を 5 章にし、県のページを高さの上限に収めるため主要 5 死因の円グラフ・医師の年齢構成・過疎と医療の地図の埋め込みを外した (過疎と医療の部品はどのテーマからも使われなくなった。部品は登録簿に残してある)。入院の利用・医療費・心の健康の章は全指標へ回した。P-05 の章の参照は供給の章へ移した。土砂災害の県のページの `narrow-first-column` と、土砂災害・自治体DX の全国のページの `few-tiles-available` は作り直す前の本番から出ていたもので、今回は直していない。残り: 次のテーマ。
- **段 3 の 6 週目も済み (2026-12-12)**: 障害福祉・実質収入・林業・港湾・エネルギー消費を契約の範囲に収めた (baseline 3/10/38/15)。エネルギー消費は CO₂ を別の章にし、部門別の消費量は産業と家庭だけを数値タイルに残した (業務と家庭乗用車は構成比の図で見える)。高さは上限内だが、エネルギー消費の県のページ (1280px) は 4,828→6,119px と上限 6,500px に近い。家計と食の支出 (17 章・超過 15) は段 3 の方針どおり、直す前に分割するかを決める。残りは下の行。
- **段 3 の 7 週目も済み (2026-12-12)**: 生活習慣と健診・職業別年収・文化芸術への参加・人材流動性・気候を契約の範囲に収めた (baseline 1/9/28/13)。人材流動性は 8 章を 5 章にし、通勤の章は通勤フローの埋め込みだけにした (昼夜間人口比率と他市区町村通勤者比率は全指標へ)。気候は 7 章を 3 章にし、県のページの高さのため豪雪指定区域の埋め込みを外した (部品はどのテーマからも使われなくなった。登録簿に残してある)。P-02・P-12 の章の参照は通勤の章へ移した。残りは下の行。
- **段 3 の 8 週目も済み (2026-12-12)**: 水道・男女共同参画・介護・生活時間・建設業を契約の範囲に収めた (baseline 1/9/20/10)。女性パートタイム時給・週60時間以上の雇用者割合 (生活時間)・建設業就業者総数は全指標へ回した。どれも高さは上限内で、カードをまとめたぶん介護の県のページ (1280px) は 3,508→4,325px に伸びた。残りは下の行。
- **段 3 の 9 週目も済み (2026-12-12)**: 小売・環境・安全・特許・地価を契約の範囲に収めた (baseline 1/6/9/6)。安全は県のページが 9,320px (1280px) あったので、カードと同じ指標の推移の図 4 枚・罪種と火災の死傷者の円グラフ・自然災害の構成比の図 2 枚・避難所の地図の埋め込み・救急と消防のカードを外して 6,399px にした。避難所の地図 (`shelter-applicability`) はどのテーマからも使われなくなった (部品は登録簿に残してある)。`safety-rate-semantics` と `safety-evidence-topics` のテストは分母をカードの題で確かめる形に直した。残りは下の行。
- **段 3 の 10 週目も済み (2026-12-12)**: 地理的アクセス・地域サービス・家計の資産と負債を契約の範囲に収めた (baseline 1/5/5/4)。地理的アクセスは駅の章の埋め込みを駅へのアクセスの地図 1 枚にし、公共施設へのアクセスの地図 (`geo-public-facility-access`) はどのテーマからも使われなくなった (部品は登録簿に残してある)。県のページは 10,155→7,436px (390px)。地域サービスの単年の産業指標 (従業者数・純付加価値額など) は全指標へ回した。**次: 契約を外れるのは家計と食の支出 (17 章・違反 15) だけ。オーナーが分割するか (例: 食料・外食・飲料と酒・光熱と通信などに分ける) を決めてから作り直す。**
- **次**: ① 表示回数の順で次のテーマを portfolio.json から選ぶ。週 3〜5 テーマずつ作り直し、`[page-*]` の baseline を下げる (家計と食の支出 17 章・医療 13 章は先に分割を決める) ② theme-designer の opus 化と theme-critic の sonnet との比較は `npm run model-usage:canary` で、少子高齢化の作り直し前 (`packages/data-configs/src/theme-catalog/__tests__/fixtures/aging-society-before-redesign.json`) を課題にして決める ③ 週次の `quality-suite-weekly.yml` の Theme quality audit に `too-tall` と、超えたテーマだけの theme-critic を足す (段 4) ④ `ask-notebooklm.mjs` の見せ方の型に残る `ranking` (47 都道府県で比べる棒と地図) は 2026-10-31 の決定 (テーマは 1 地域を見せる) と食い違う。apply-design.ts での扱いを確かめ、型から外すか直す。
- **関連の深い指標の自明な組**: 本番の少子高齢化の 8 行のうち「15〜64歳人口割合 × 老年人口指数 (-0.95)」「15歳未満人口割合 × 年少人口指数 (+0.90)」は定義で決まる関係で、読者に新しいことを言わない。相関の生成 (`app/correlation/by-theme/<theme>.json` を作る workflow) で、分母・分子を共有する組を外す。完了条件: 少子高齢化の一覧からこの 2 行が消え、外した組の数を生成の出力に出す。
- **NotebookLM が使えない**: この Mac に `notebooklm` の CLI (`~/bin/notebooklm`・`~/.notebooklm-venv`) が無く、週次の notebooklm-seo は 2026-12-05・12-12 とも 10/10 が失敗。見本の調査は白書の公式ページの取得と Codex で代えた。CLI を入れ直し、ログインはオーナーが行う。完了条件: `ask-notebooklm.mjs` がテーマのノートに 1 問を聞いて答えを返す。
- **撮影の道具の誤り**: `capture-theme-page.mjs` は (a) `view: "tiles"` のグループの題をカードの見出しとして探して見つからず落ちる (tiles は題を描かない) (b) dev サーバーでは数値の取得の前に見出しを読み、切り替えのカードの題を取りこぼす。(a) は tiles を期待から外し、(b) は章の中のカードの描画を待つ。完了条件: 少子高齢化の作り直し後の dev で 5 幅とも exit 0。

## 🟢 低 — 再開条件を満たしたら着手する

### [LOCAL-SQLITE-BINDINGS-01] この Mac で SQLite のネイティブモジュールが読めず、GIS の使い捨て DB のテスト 2 件が手元だけ落ちる
タグ: [開発環境] [種類:不具合] [実行:対話] [起票:2026-12-13] [領域:管理]

- **観測 (2026-12-13)**: `npm run test:packages` で `packages/gis/src/mlit-ksj/__tests__/disposable-catalog-db.test.ts` の 2 件が `Error: Could not locate the bindings file` で落ちる。同じ時期の CI (run 49044699384) では通っている。
- **[仮説]** Node の版 (手元 v26) に合うネイティブモジュールが build されていない。**検証**: `npm rebuild better-sqlite3` のあとにテストを再実行する。**期日**: 次に packages のテストを手元で回すとき。
- **完了条件**: 手元の `npm run test:packages` でこの 2 件が通る。

### [KAKEI-MARKET-SIZE-PILOT-01] 品目 × 地域の「1 世帯あたり支出と推計市場規模」のページを 10 品目ほど試し、検索と記事への送客を 8 週測る
タグ: [収益化] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:サイト]

- **起点**: 公庫の創業の手引は「世帯数 × 1 世帯あたり消費額 × シェア」で売上を見積もる例を示し、材料に e-Stat の家計調査を挙げている。
- **前提**: `KNOWHOW-SUBSIDY-EVIDENCE-01` の判定の後に始める (1 つずつ試す)。採否は `SUBSIDY-EVIDENCE-STRATEGY-01`。
- **ページの形**: 主役は品目別の 1 世帯あたり支出 (出典・年次・対象の世帯区分つき)。市区町村の世帯数を掛けた推計は「上限の目安」として並べる。利用者が自分の商圏の世帯数とシェアを入れる計算欄を付ける。「市区町村の市場規模」を主役にしない。
- **弱点と対処**: 家計調査の品目別の値は 52 市 (県庁所在市と政令市) だけ。ほかの市区町村は県庁所在市の値で代えるか按分する推計になるので、「推計」と方法を値のそばに書く。世帯区分をそろえる。市区町村は商圏より粗いので、これだけで売上の予測は作れないと書く。
- **次 (実行順)**: ① 品目を選ぶ (創業の多い業種に当たるもの: パン・外食・理美容・菓子・コーヒーなど。既存の家計調査ページの検索語と重ねて決める) ② 世帯区分と推計の方法を決めて `packages/` の既存の家計調査の指標に乗せる (新しい取得は増やさない) ③ 雑学の読者向けの既存ページとは別の入口として出す (事業戦略 §4.6: 雑学の流入を商品へ流す前提を置かない) ④ `nav_click` で記事への送客を数える。
- **判定 (提案値)**: 続ける = パイロットのクリックの合計が既存の家計調査ページ 1 本あたりの中央値以上で、有料記事への送客が月 10 クリック以上。やめる = 中央値の半分未満。広告の収入では評価しない。
- **完了条件**: 8 週のクリック・検索語・送客が記録され、品目を広げるか・やめるかを決めた。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 前提カードの判定の後。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す
- **統合 (2026-11-30・WAGE-RULE-PAGE-01)**: 拡張候補: 賃上げ要件の地域別最低賃金 (+30〜50 円) と物価上昇率のページ。物価の指標が要領に定義されていない。このカードを再開したときに作るか決める (11-30 判断で今は作らない)
- **(WAGE-RULE-PAGE-01) 2026-11-30 オーナー判断 (判断表)**: 作らない。理由: 再開条件が未成立。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [BLOG-LIVABILITY-PURPOSE-SERIES-01] 「住みやすい県ランキング」を目的別 (子育て・老後・一人暮らし・移住) に分けたシリーズを作るか決める
タグ: [コンテンツ品質] [種類:意思決定] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **証拠 (GSC 2026-W42)**: 「住みやすい県ランキング」2,229・「住みやすさランキング 都道府県」451・「住みやすい都道府県ランキング」418 など、計約 3,700 表示。
- **案**: 目的ごとに指標と重みを明示した 4 本 (子育て・老後・単身・移住)。重みと指標は記事内に書き、読者が組み替えられることを示す。市区町村の子育て (`MUNI-KOSODATE-RANKING-01`) と指標を揃える。
- **決めること**: 総合の 1 本の 4 週の実績を見てから作るか、今作るか。合成指標は恣意的に見えるので、重みの根拠を書けない目的は作らない。
- **2026-11-30 オーナー判断 (判断表)**: 総合の実績を待つ。理由: 重みの根拠を書けない目的は作らない。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [MUNI-ROUGO-CARFREE-01] 老後に車なしで暮らせる町を、子育てと同じ型で 3 ページだけ試す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **打ち手台帳**: EXP-009。前提は `MUNI-PREF-RANKING-ROUTE-01` (型ができていること)。追加の能動時間は使わない範囲でやる。
- **読者の課題 / HARM**: 本人・親の老後の住まいで、車がなくても買い物・病院に行けるか (H・M)。推定検索数「老後 住みやすい街」月 384 で需要は小さい (調査 §8)。
- **指標の候補 (既存)**: `elderly-population-ratio`・`retail-store-count-per-1000`・`general-clinic-count-per-100k`・`general-hospital-count-per-100k`・`single-person-household-old-population-ratio`。公共交通は既存指標に無いので、最初は入れない。
- **次**: ① 3 ページ分の指標を決めて公開する ② 台帳 EXP-009 を running にして 8 週後に子育てと同じ基準で判定する。
- **完了条件**: 3 ページが公開され、8 週の判定が台帳にある。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 前提カードが未完・需要が小さい。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [MUNI-IJU-COMPARE-01] 移住先選び (雪・車・仕事) の市区町村比較を、子育てと同じ型で試す
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-10-28] [領域:サイト]

- **打ち手台帳**: EXP-010。前提は `MUNI-PREF-RANKING-ROUTE-01`。老後の 3 ページの後に出す。
- **読者の課題 / HARM**: 地方移住を考える人が、雪・車・仕事の条件で候補を絞れない (A・M)。推定検索数「移住 おすすめ」月 4,320、移住相談 73,003 件 (2025 年・過去最多)。JOIN・自治体広報など競合が強い (調査 §8)。
- **次**: ① 雪 (降雪日数・積雪)・車の必要度・求人の市区町村指標が取れるかを確かめる (既存の `movers-in` / `movers-out` は使える) ② 取れる指標で 3 ページ公開し、台帳 EXP-010 を running にして 8 週後に判定する。
- **完了条件**: 指標が足りずに見送るか、3 ページが公開されて 8 週の判定が台帳にある。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 老後の後と決めてある。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [FUNNEL-CTA-01] 非表示にした ranking 末尾の商品案内を、商品・導線・計測を整えて再評価する

タグ: [UI・UX] [種類:改善] [実行:対話] [起票:2026-10-05] [領域:サイト]
- **2026-12-04 前提の変更**: 案内先のマガジンは止めるので、案内先は e-Stat × Claude Code キットにする (キットの公開後)。

- **判断 (2026-11-12 オーナー指示)**: 「e-Stat × Claude Code 完全ガイド」の案内をランキング共通レイアウトから外す。商品展開と導線を整えてから再評価し、自動では再表示しない。
- **根拠と限界**: 保存済み GA4 `data/ga4/snapshots/2026-W44/` (2026-10-04〜10-31) は `cta_click` 全体 11 件、ランキングページ 3 件。ただし、この商品案内へのクリックとは特定できない。`product-referrals` は 0 行だが商品計測追加 (11-03) より前の期間で、クリック率 0 と判断しない。旧カードのカスタムディメンション未登録は 09-24 時点の記録であり、再開時に最新の保存済み計測で確認する。
- **再開条件**: 想定購入者・解決する業務・無料情報との差・販売内容を説明でき、関連するランキング面からの導線を定義できること。計測が有効な期間と判定基準をそろえ、オーナーが限定的な再表示を判断する。
- **実行順**: ① 商品と対象読者、案内するページ、購入先を整理する ② `data/note/magazines.json` の `koumuin-estat-claude-code` と ID で結び、表示可否・対象面・リンクを既存の商品台帳へ統合する (専用 TS の URL やカテゴリ列挙に戻さない) ③ `PRODUCT-REFERRAL-MEASURE-01` と連携し、商品 ID・配置別の表示→クリックと販売実績を確認する。遷移先の購入まで追跡できない場合は限界を明記する ④ 期間・継続/停止条件を先に決め、関連性の高い面だけで試す。
- **停止条件**: 購入理由・対象面が未確定、表示数の分母や商品別クリックが取れない、または試行の停止条件に該当した場合は非表示を維持する。
- **完了条件**: 台帳からの配線と計測を確認し、限定試行の結果から継続・修正・撤去を判断して記録する。全ランキングへの一律再表示を完了扱いにしない。
- **注意 (2026-11-24)**: 参照が無かった `apps/web/src/features/ranking/funnel/funnel-cta-config.ts` を APPS-KNIP-UNUSED-01 で消した (8d3a25868)。再表示を決めたら git から戻す。
- **2026-11-30 オーナー判断 (判断表)**: 非表示を維持。理由: 再開条件の購入者像が未整理。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [SUBSIDY-FIELD-MAP-01] 「どの制度のどの欄に、どの統計を、どの粒度で」の対応表を無料で出し、推計ページと記事の入口にする
タグ: [コンテンツ品質] [種類:制作] [実行:対話] [起票:2026-11-11] [領域:サイト]

- **起点**: 公式の資料は統計の名前をほとんど挙げていない (名指しは統合補助金の RESAS だけ。)
- **材料**: `docs/02_実装計画/49_補助金の根拠データとAIノウハウ展開仕様.md` §7 の表 (持続化 第 20 回、新事業進出・ものづくり統合補助金、経営革新計画、公庫の創業計画書、賃上げの要件、事業承継・M&A、統計が要らない制度)。要領の原文で確認済みの範囲と、未確認の範囲 (統合補助金の第 2 回の日程、持続化の記入例) が分かれている。
- **形**: ブログのハブ記事 1 本。制度ごとに、欄の名前・求められる中身・使える統計 (e-Stat のどの調査・どの粒度)・stats47 のどのページで見られるか・見られないものは jSTAT MAP など公式の無料ツール。要領の版と確認日を必ず書く。欄に書く文章の例は載せない。
- **前提**: `KAKEI-MARKET-SIZE-PILOT-01` と同じ時期に出す (表から送る先が要る)。制度の事実は公開の前に公募要領で確かめ直す (回が変わると欄も変わる)。
- **維持**: 公募の回が変わったら更新する。更新できないなら古い回の記述を残さず、確認日を見出しの近くに置く。
- **完了条件**: 記事が公開され、表から推計ページ・有料記事への遷移が計測できる状態になっている。
- **2026-11-30 オーナー判断 (判断表)**: 見送る。理由: 親カードが未決。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [SNS-LEDGER-ID-RACE-01] 投稿台帳の id を CI とローカルが同時に採番して衝突する経路を塞ぐ
タグ: [SNS・マーケ] [種類:不具合] [実行:対話] [検証:npm run sns:trace:check] [起票:2026-10-10] [領域:チャネル]

- **trigger**: 台帳の id 衝突がもう一度起きたとき。
- **事象**: 2026-10-10 のリリースで、IG cron (CI) が `data/sns/posts.json` に新しい行を id 1076 で足した。
- **緩和済み**: Instagram は予約表の登録時に id を決める形にした (`register-ig-schedule.cjs`)。CI が新しい行を作るのは、予約表に無い投稿を記録するときだけになった。
- **手順 (案)**: CI が書く行は採番せず、ローカルで登録済みの id だけを更新する。登録の無い投稿は CI では記録を保留し、検査で知らせる。どうしても足す場合は、id の範囲を CI とローカルで分ける。
- **完了条件**: CI の workflow が新しい id を採番する経路が 0 本になり、`sns:trace:check` に検査が入っている。
- **確認 (2026-11-23)**: 投稿台帳に新しい ID を振る CI の経路は `post-instagram-scheduled.yml` の 1 本だけ (`record-posted.cjs` が予約表に行の無い投稿のときだけ `store.insert` する)。この workflow は停止中 (`disabled_manually`) で、Instagram の自動投稿の再開はオーナー判断。再開するときに、CI では insert せず保留して `sns:trace:check` で知らせる形へ直す。
- **棚卸し (2026-11-24)**: 直す対象は `.claude/scripts/instagram/record-posted.cjs` と `packages/ops/src/sns`。本文のとおり IG の自動投稿を再開するときに直すので、再開の判断を待つ。
- **2026-11-30 オーナー判断 (判断表)**: 再開時に直す。理由: workflow は停止中。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [SNS-KAKEI-EXPANSION-01] 家計調査のnote・サイト内容をX・Instagramへ展開する（再開指示待ち）
タグ: [SNS・マーケ] [種類:制作] [実行:対話] [起票:2026-10-19] [領域:チャネル]

- **判断・再開条件**: 2026-10-19のユーザー指示でSNS展開は後回し。note・サイトの既存公開分は維持し、SNSはユーザーが再開を指示するまで保留する。note・サイトの拡充は `CONTENT-KAKEI-EXPANSION-01`。
- **次・担当**: 再開時にx-strategist / instagram-strategistが既存note・サイトから家計支出の10分類・個別品目比較・都市ごとの特徴品目の候補を選び、共通4:5・1枚型で管理画面のnote・X・Instagramを比較して確認する。既存の試作素材を維持する。
- **停止条件・完了条件**: 今は制作・レンダリング・投稿を行わない。候補の3媒体比較・確認ができれば制作準備完了とし、投稿・予約は別途ユーザーの明示指示を得る。
- **2026-11-30 オーナー判断 (判断表)**: 保留継続。理由: 10-19 オーナー指示で保留。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [IMAGE-BOUNDARY-CONSOLIDATE-01] 画像まわりの依存の向きと重複を直す
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-06]

2026-11-06 の監査で出た指摘 4・9・10 に対応する。手順は vault の `memos/stats47画像まわり_次セッションの指示.md`、指摘の全文は `memos/stats47画像まわり監査_2026-11.md`。

- **範囲**: `GONE_BLOG_SLUGS` と `BRAND` を共有パッケージへ移す。`OgpVisualType` を `as const` の配列から導出する。`generate-blog-thumbnails.ts` と `generate-blog-thumbnails-cloud.ts` の重複を lib へ移す
- **判断待ち**: `BRAND` を移すと `rendererHash` が変わり、全画像の fingerprint が変わる。週次の自動修復は種別ごとに500件までなので、既定のままでは ranking で5週ほど [OGP Alert] が続く。手動で上限を上げるか、`BRAND` だけ後回しにするかをオーナーが決める
- **完了条件**: 別ブランチの PR が作られ、型検査と関連テストが通っていること。本番デプロイと R2 への書き込みはしない
- **2026-11-30 オーナー判断 (判断表)**: 後回し。理由: そのままだと OGP Alert が約 5 週続く。再開の条件は上の理由のとおりで、満たしたら 🟡 へ戻す

### [HARNESS-SMALL-COSTS-01] Stop hook 6 本の起動と、増え続ける運用の記録 (効果が小さいので、次に触るときにまとめて直す)
タグ: [エージェント・SSOT] [種類:改善] [実行:対話] [起票:2026-11-22] [領域:管理]

- **事実**: Stop 1 回で node が 6 回起動する (起動だけで各 59ms。)
- **再開条件**: Stop hook か backlog-loop の台帳を次に変更するとき、または ledger.json が 1MB を超えたとき。
- **次**: Stop hook を 1 プロセスにまとめる。findings は前回の位置から読む。ledger の完了分を月ごとに分ける。旧置き場も 7 日で prune する。
- **完了条件**: 変更なしの Stop が 0.5 秒未満で、ledger.json が 200KB 未満。
- **進捗 (2026-11-25・339bff842)**: Stop の findings 検査が transcript を前回の位置から読むようにした (79MB で約 4 秒 → 2 回目以降 1ms)。残り: Stop hook 6 本の 1 プロセス化 (`.claude/settings.json` の登録の書き換えが要る)、ledger の月ごとの分割、旧置き場の 7 日 prune。完了条件の 0.5 秒未満・200KB 未満は未測定。

## 🟣 判断待ち — やるかどうかの意思決定が未了

### [MACBOOK-SCHEDULED-TASKS-RETIRE-01] MacBook の Claude 予定タスクを退避した。Mac mini で必要な定例を決めて登録し、MacBook で再発しないことを確かめる
タグ: [エージェント・SSOT] [種類:意思決定] [実行:対話] [起票:2026-12-06]

- **証拠 (2026-12-06)**: 2026-12-05 07:32 JST の認証付き計測 (実行 ID 1796423668463・commit 0ab8b43a4) は、MacBook の Claude デスクトップの予定タスク `stats47-weekly-review` が起動したものだった。launchd・cron には stats47 の項目が無く、予定タスクの一覧ツールも空を返していた。それでも実行されたので、スケジュール定義の保存先は未特定。
- **対応済み**: 定義ファイルを `~/.claude/scheduled-tasks-disabled/` へ退避した (削除はしていない)。stats47 の `stats47-weekly-review`・`stats47-daily`・`stats47-cpu-isr-judge`・`stats47-measurement-cycle-first-scheduled-check`・`threads-topup-log-check-0924` と、両リポジトリ共用の `morning-login-check`。土木ノートの 9 件は doboku-note の backlog に別カードがある。
- **次**: (1) Mac mini で必要な定例を決めて登録する (退避した SKILL.md が元の指示文)。(2) 2026-12-12 07:30 以降に MacBook の `~/Library/Logs/stats47/weekly-saturday.log` へ新しい start が出ないことを確かめる。出たら別の起動元があるので調べ直す。(3) 2026-12-05 に MacBook が書いた週次レビュー (commit 1f0bef3df4 など) と Mac mini 側の W48 レビューが重複・競合していないか照合する。
- **完了条件**: Mac mini の定例が決まり、12-12 に MacBook からの起動が無かったと確認できる。
- **Mac mini の棚卸し (2026-12-06・読むだけ)**: stats47 の定期実行は予定タスク 3 本 (`stats47-daily` 毎日 09:05・`stats47-weekly-review-2` 土曜 07:30・`stats47-growth-levers` 日曜 08:05) だけで、launchd は `com.stats47.ollama` (常駐の ollama) だけ、crontab は無い。12-05 07:34 に Mac mini で週次の取得を起動したのは `stats47-weekly-review-2` (lastRunAt 2026-12-04T22:34:26Z、`weekly-saturday.log` の start 07:34:36)。MacBook の launchd 5 本は Mac mini で二重になっていない: `local-resources`・`session-preflight` は `daily-task.sh` の朝の段に統合 (86b7ec639)、`threads-topup` は停止 (41f82c002)、`x-verify-posted`・`sns-image-review` は停止 (91b78de7d)。MacBook の予定タスク 3 本のうち `stats47-daily` は Mac mini の新しい `stats47-daily` (daily-task.sh を回す) が置き換え済み、`morning-login-check` のログイン点検は daily-task の段と launchd `com.minamidaisuke.login-check` (doboku-note 管理) が持つ。(3) の照合: 1f0bef3df4 は origin に無く、develop の W48 レビューは 6e7b2c04c の 1 本だけで重複なし。
- **済み (2026-12-06・オーナー承認)**: 下の ① ② を両方行った (① は `~/.claude/scheduled-tasks-disabled/stats47-weekly-review/` へ移した。② はコメントを直した)。残りは 12-12 の確かめだけ。
- **残り (オーナー判断・済み)**: ① Mac mini の `~/.claude/scheduled-tasks/stats47-weekly-review/` は一覧に出ない旧定義 (cwd が旧パス) の残骸。`~/.claude/scheduled-tasks-disabled/` へ退避する案。② `scripts/scheduled/weekly-saturday.sh` の冒頭コメントは「無人の自動起動はやめた (2026-11-08)」のままで、2026-11-14 の決定 (予定タスクが土曜 07:30 に無人で回す。weekly-review の SKILL.md「無人で実行するとき」) と食い違う。コメントを 11-14 の決定に合わせる案。

### [DOCS-CONSOLIDATION-2026-12] 文書・カード・agent の構造の統合を、オーナーが 1 つずつ決めて進める
タグ: [エージェント・SSOT] [種類:意思決定] [実行:対話] [検証:npm run docs:check] [起票:2026-12-04] [領域:管理]

- **起点 (2026-12-04)**: オーナーの指摘「ドキュメントが多すぎる」。戦略・計画・カード・規約・メモリを棚卸しし、決定と食い違う記述の修正と、前提の無いカード 24 枚の削除までは済んだ (cf6e0761f・4bfdcbbbf・35f113237)。構造を変える統合は判断が要るので残した。
- **判断 (効果が大きい順)**: ① 事業戦略 (761 行) を方針だけに絞り、商品ごとの価格・判定の数値・期日は台帳 (`product-strategy.json`・`experiments.json`) を正本にして参照だけにする ② `annual.md` を `backlog.md` に統合し、待ちのタグと期日で絞り込む (2026-11-14 の決定と検査 DG090・DG091 の変更が要る。annual の 80 枚のうち期日超過が約 40 枚) ③ 親子のカードをまとめる (GSC 11 枚・AdSense 5 枚・CI 6 枚・ノウハウ商品の入口 4 枚) ④ 今月・今週の計画から KPI の値と施策の行の写しをやめる (計画を作る skill の書式の変更) ⑤ rules の統合 2 組 (`admin-ui.md` → `ui-components.md`、`browser-use-cleanup.md` → `local-environment.md`) と `docs/INDEX.md` 62〜139 行の規則の写しの削除 ⑥ agent 60 体のうち effort を書いていない 54 体に、canary で比べたうえで effort を書く (`note-critic` の opus → sonnet の提案は canary 未実施)。
- **実物を確かめて見送ったもの (判断が要る)**: (a) アフィリエイトの agent 3 体 (`asp-scout`・`affiliate-operator`・`a8-csv-auditor`) と skill 6 本の退役。`affiliate-ads-standards.md` に「部品と台帳は戦略を練り直すときのために残している」とあり、`scout-asp` は土曜の定期実行・`package.json`・A8 の取得に、`audit-affiliate-relevance` は PR の検査に配線されているので、消すなら停止ではなく撤退の決定と配線の撤去が要る (b) `docs/10_SNS戦略/04_地方財政テーマSNS展開.md` の削除。`sns/generate-compare` の SKILL がテーマ定義として読んでいる (c) `docs/30_note記事企画/backlog/` の整理。コンテンツ backlog の置き場として CLAUDE.md と `weekly-plan` が指しており、`H-howto-maps-data.md` は進行中のカードが使う。D 系 16 本の「有料化候補」の一文だけ直した (d) `sns-content-standards.md`・`ogp-image-standards.md`・`recorded-measurement-first.md` に残る YouTube・TikTok・Kindle の表紙・A8・KDP の記述の削除 (土曜の取得がまだ読んでいるかを先に確かめる)。
- **見つけた不具合 (小さいもの)**: 広告の停止後も `affiliate-dashboard-refresh.yml`・`publish-affiliate-ads.yml`・`scripts/scheduled/scout-asp-weekly.sh` が残っている (動いているかは未確認) / `docs/INDEX.md` 53〜60・117 行が `00_プロジェクト管理` を 4 ファイルと書いている (実物は 2) / `improvements.md` 11 行の詳細ログの置き場が旧パス / `data/note/paid-landing/` に無料化した 3 本の spec が残る / カテゴリのタグが語彙外・無しのカードが約 13 枚 / キット (e-Stat × Claude Code) を扱う rule・agent・skill が無い。
- **① の経過 (2026-12-04)**: 商品の細目は外した (オーナー指示「事業戦略を絞る」)。§3・§4.4・§4.6 から価格・判定の数値・期日を消し、§4.4 の表を「商品群・方針・正本の台帳」の形にした。以後、商品の決定は台帳と表の 1 行で済む。§4.1 の自動広告の設定と手置きの枠の大きさ・置き方は `affiliate-ads-standards.md`「AdSense の配置の規則」へ移し、戦略には方針 5 行を残した (オーナー指示「広告の規則を移す」)。§4.2 の見込み収益の式・基準の値・守ることの細目も同じ規約の「アフィリエイトを再開するときの選び方と守ること」へ移した (オーナー指示「§4.2 も移す」)。§2.7 の競合の表は台帳 `data/products/competitor-scan.csv` へ移した (表にだけあった公的サービス・書籍・法人向けデータベース・白地図データ・note の作り方の 15 行を platform=public / direct / note で足し、管理画面 `/product/competitors` に出る。戦略には読み取りの箇条書きを残した)。行数は 764 → 725 で、大きくは減っていない (戦略の大半は方針と、方針に近い規則だった)。行数を大きく減らすには、置き場を変える判断が要る次の塊を移す: §2.5 のペルソナの表 (約 26 行。CLAUDE.md が「ペルソナ §2」を SSOT と定めていて、移す先の台帳が無い) / §6 のメディアの競合の表と広告収益の換算 (約 50 行)。
- **②・③ は統合しない (2026-12-04 オーナー決定)**: `annual.md` は backlog と分けたまま、GSC・AdSense・CI・ノウハウ商品のカードもまとめない。残る判断は ④・⑤・⑥ と (a)〜(d)。調べた事実: ② `annual.md` の 80 枚は全部が `[待ち:時期]` (25) か `[待ち:観測]` (55) と `[期日:]` を持ち、2026-11-14 の決定どおりの中身だった (待ちの無いカードは 0 枚)。期日を過ぎた 39 枚は 11-25〜12-02 の期日で、週次の計画が引く前の 1 週分。統合すると backlog は 189 → 269 枚・約 78 万バイトになり、目安の 200 枚を超える。`annual.md` を名指しするコード・設定は 11 ファイル (`check-docs-governance.cjs`・`docs-governance.json`・`backlog-loop/` の 3 本・`backlog-lib.cjs`・`strategy-lanes.cjs`・`cycle-health.mjs`・`morning-summary.mjs`・`growth-levers.mjs`・管理画面の `todo.ts`)、テスト 6 本、skill 2 本 (`weekly-plan`・`monthly-plan`) で、置き場の決まり (`todo-standards.md`) は doboku と共通。統合の効果は「ファイルが 1 つ減る」だけで、カードの枚数は変わらない。③ GSC 15 枚・AdSense 4 枚・CI 10 枚・ノウハウ商品 3 枚を読んだ。親と子の関係ではなく、別々の問題と完了条件を持つカードだった (GSC ならサイトマップの更新日・正規 URL・404 の分類・通知の対応付けなど)。1 枚にまとめると 2〜5 万バイトのカードになり、8,192 バイトの上限 (DG086) に反する。カードの中で済んだ経緯が占める量も測った: 「済み・経過・経緯・背景」で始まる行は backlog の 8%・annual の 9% で、削っても大きくは減らない。枚数を減らす手段は、期日の来たカードを週次で実行するか消すことだけ (`SIMPLIFY-REVIEW-LOOP-EXECUTION-01`)。
- **管理画面で確かめて残ったもの (2026-12-04)**: (e) 判断ゲート「計測」の判定元と KPI の「アフィリエイト収益効率」が、12-03 に消した週次の計測を前提にしている。AdSense に替えるか外すかを決める。(f) `KDP_PUBLICATION_PLAN`・`kindle-publishing-standards.md` §1 末尾・`kdp:weekly` は 11-14 の方針のまま ((d) と一緒に扱う)。(g) Kindle の売上 ¥413 が「取り下げ・未出品」の群に出る理由は未確認。
- **完了条件**: ①〜⑥ と (a)〜(d) のそれぞれに、やる・やらないの決定が記録され、やるものは実行して `npm run docs:check`・`npm run check-datasets`・`node .claude/scripts/lib/check-agent-skill-consistency.cjs` が error 0。
- **禁止**: 事業戦略の方針の段落を承認なしに変えない。配線の残るスクリプト・skill を、参照を確かめずに消さない。
- **観測 (2026-12-12・W49 週次レビュー)**: 広告の停止後も `weekly:collect` の段 scout-asp が走り、W48・W49 と 2 週続けて append-dry-run (A8 の offer profile 不在) で失敗して段の失敗に数えられている。(a) の撤退か停止を決めるとき、土曜の取得からこの段を外すかを一緒に決める。

### [BLOG-GEMINI-AUTHOR-01] Gemini 無料枠でブログ下書き3本を小試験し、型別の通過率を比べる
タグ: [コンテンツ品質] [種類:制作] [実行:ユーザー] [起票:2026-10-28] [領域:サイト] [待ち:ログイン]

- **2026-11-01 オーナー判断**: Gemini を量産手段として再採用する。新しい無料枠キーを登録する。ブログは当面 author=Gemini、critic=Claude headless で3本を小試験し、型別の PASS 率・事実誤り・費用を既存の Claude author と比べる。品質ゲートは緩めない。
- **用意済み (branch `claude/determined-newton-2d077c`)**: `write-blog-headless.ts --author gemini-api` で既存の `gemini-text-client.ts` を使って下書きを書き、決定的ゲートと Claude の critic に通す。run の最初に極小の実生成で鍵を確かめ、HTTP 402 / クレジット枯渇は billing として止まる (以前は 402 を bad-request に分類していたので直し、単体テストを足した)。手元の `.env.local` に `GEMINI_API_KEY` は無い (GitHub Secrets 専任) ので、実際の生成は試していない。
- **根拠**: 公式料金表 (https://ai.google.dev/gemini-api/docs/pricing・2026-10-28 確認) では 2.5 Pro / 2.5 Flash / 2.5 Flash-Lite / 3.x Flash / 3.5 Flash-Lite に無料枠があり、3.1 Pro Preview と画像系には無い。無料枠の入出力は Google の製品改善に使われうるので、公開データ (R2 の観測値と記事) だけを渡す。今の鍵は課金 project の前払いクレジット枯渇で 402 (ランキング解説の日次 run で 48 run 中 44)。2026-10-26 にオーナー判断で Gemini の経路は中止した。
- **次**: キーを `.env.local` に置くか、コマンド実行時の環境変数として渡す。`--author gemini-api --critic claude-sonnet` で3本試し、`headless-runs.csv` で Claude author と通過率を比べる。GitHub Secret だけでは手元の blog CLI は鍵を読めない。

