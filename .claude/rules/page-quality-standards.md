---
paths:
  - ".claude/scripts/page-quality/**"
  - ".claude/skills/analytics/performance-improvement/page-quality-budgets.json"
  - "apps/admin/app/site/page-audit/**"
  - "apps/admin/lib/server/page-quality.ts"
  - ".github/workflows/quality-suite-weekly.yml"
---

# ページ品質監査 (肥大化・重複・速度) 規約

ページのHTML/RSC肥大化・DOM過剰・リンク重複・広告重複・構造化データ異常・console/pageエラー・
モバイル横スクロールを継続的に検出する仕組み。**既存の週次PSI (`fetch-metrics-weekly.yml` の psi job) ・Cloudflare監視とは
別系統で、両者は変更・削除しない** (PSIはLighthouseスコア/CWV専任、本仕組みは静的解析+DOM/リンク/広告/構造化データ専任)。

## 2段階の検査

1. **変更時 (軽量・明示実行)**: `npm run page-quality:check -- --base-url <url> --base <ref>` が git diff から
   影響テンプレートを判定し (`templates.ts` の `affectedTemplates()`)、各テンプレート代表URL 1件だけを検査する。
   共通レイアウト・広告・データ取得層 (`SHARED_PATH_RULES`) を変更した場合は全テンプレートを検査する。
   リリース前は `npm run check:release-local` (production build 1 回を代表 E2E と共有) で実行する。
   **PR CI の必須 gate ではない (2026-09-18 に外した)**: CI 内で `next start` して本番 R2 を読むため結果が
   PR の差分と独立に変わり (本番データの変化、`SITEWIDE-DUPLICATE-LINK-RATIO-01` のようなサイト横断の
   既知違反が代表 URL に乗る)、PR #974 で 5 連続失敗・#977 でも赤になった。PR 必須へ戻すのは、R2 を固定
   fixture に差し替えて決定的にできたときだけ。
2. **週次 (全件)**: `npm run page-quality:audit-weekly` が `sitemap.xml` から公開対象URLを列挙し
   (独自URL SSOTは持たない)、本番へ直接アクセスして並列数を制限しながら静的解析を行う。
   `quality-suite-weekly.yml` の page-quality job が `--concurrency 12 --skip-rsc --browser-representative` で実行し、
   error違反があれば `page-quality-alert,auto-generated` ラベルでIssueを起票する。
   - **`--rotate N`**: 県内の市区町村ランキング (`/municipalities/ranking/<key>/<県>`・約 3.3 万ページ) だけを N 週で一巡させる。
     ほかの URL は毎週すべて調べる。見送った件数はログに出す。既定 (指定なし) は全件で、2026-12-19 は全件だと 120 分に収まらず打ち切られた。
   - **全URL (静的)**: 上記の肥大化・重複に加え、画像切れ (`broken_images`)・空の見出し (`empty_headings`)・
     「データ出典」見出しの重複 (`duplicate_data_source_sections`)・新しいタブで開かない外部リンク
     (`external_links_same_tab`。規約は `docs/01_技術設計/04_デザインシステム.md`「外部リンク」)・
     記事チャート SVG の文字のはみ出し・重なり (`blog_svg_text_issues`。下記「チャートの文字の検査」)
   - **代表URL 12 件とデータの型の違い (variants) 32 件だけブラウザ**: 文字の切れ (`clipped_text`)・タップ要素の重なり
     (`overlapping_tap_targets`)・
     SVG チャートの文字の切れ・重なり (`chart_text_issues`)・axe-core の WCAG A/AA critical/serious 規則数 (`a11y_violations`)。全URLをブラウザで開くのは
     コストが見合わない。variants は `templates.ts` の `variants` に持つ (観測 1 年だけ・古い年・長い名前・負の値・県庁所在市・
     市区町村・Geo の各ページ型など)。同じテンプレートでも崩れはデータの形から出るため、2026-09-25 の UI 全面点検
     (44 ページ × 7 幅・211 件の指摘) の対象をそのまま週次に移した。44 ページを並列 3 で撮影する (`BROWSER_PAGE_CONCURRENCY`)
   - **RSC は全件では測らない** (`--skip-rsc`): RSC はキャッシュされず 1 件ごとにサーバー描画する
     (実測 0.5〜3.7 秒/件)。2026-09-19 の初回は RSC 込み並列 4 で 45 分の制限内に 1,200/6,237 URL しか進まず
     打ち切られた。RSC 抜き並列 8 は手元で 800 URL 122 秒だったが、CI では全件 54.5 分かかった (2026-09-23 実測。
     GitHub のサーバーから本番までが遅い)。並列を 12 に上げ、ジョブの制限時間を 120 分にしている。RSC は代表URL検査で測る

## スクショ保存と週次 agent の確認 (2026-09-23)

代表URL 12 件と variants 32 件を、表示が切り替わる幅ごとに 7 幅 (390 / 640 / 768 / 992 / 1024 / 1440 / 1920px。
`tailwind.config.ts` の sm・md・lg・xl・2xl と左サイドバーの 992px 境界。`lib/screenshots.ts` の `VIEWPORTS` が正典)
で撮影する。R2 `state/page-quality/screenshots/latest/` に全幅の PNG (翌週の比較元・上書き・11 ページで約 38MB、44 ページで約 150MB の見込み) を、
`<date>/` に agent が確認する 3 幅 (390 / 768 / 1440) だけ WebP (約 4.4MB/週) を置く (400 日で自動失効する `state/` prefix)。
先週の `latest/` と画素比較した変化率 (0〜1、高さの変化も数える) を LATEST.md に出す。
各幅で横スクロール・文字の切れ・タップ要素の重なりも測り、412px の代表URL検査が見ない幅 (640px 以上) の件数を
`responsive_layout_issues` (warning) にする。読み込みは load まで必須・通信の落ち着き待ちは 10 秒で打ち切る
(ホームは networkidle を待つと 45 秒で時間切れになった)。1 幅の失敗は `screenshot_failed@<幅>` として残し、他の幅は捨てない。

続けて Claude (sonnet・`Read`/`Glob` だけ・ファイル書換なし) が `.claude/prompts/ci/page-ui-review.md` に沿って
3 幅のスクショを確認し、JSON schema の構造化出力で指摘 (最大 20 件) を返す。確認するのは代表URL 12 件を毎週と、
variants を key 順に 4 つへ分けたうちの 1 組 (ISO 週番号で決める。`reviewPageKeys()`・`REVIEW_ROTATION_WEEKS`) で、
約 20 ページ。variants は 4 週で 1 巡する。撮影ファイル名・指摘の `template` はページの識別子 (`page_key`。variants は
`<種類>--<id>`) を使う。縦長の全体像は縮小されて文字が
読めないので、画面 1 枚分ずつ切り出した画像 (`tilePaths`、R2 には上げない) を読ませる。
**記録と通知の判断はスクリプトが行う** (`record-ui-review.ts`): 撮影していない画面を指す指摘や形の崩れた
指摘は捨て、結果を `data/page-quality/metrics/ui-review-latest.json` に残す。
agent の「問題なし」は自己申告なので、execution file の `Read` 呼び出しから実際に読んだ切り出しを数え
(`readCoverage()`・失敗した Read は数えない)、`readCoverage` に枚数を残す。1 枚でも読み残したページは
`reviewedPages` に入れず (その週は過去の指摘を閉じない)、読み残しがあれば指摘 0 件でも通知する (2026-10-02)。
手元の試行 (2026-09-23) は 11 ページで 73 回のやり取り・2 分半だった。約 20 ページを見るため `--max-turns 300` (2026-12-05 に 214 回で 200 を超えたので上げた)・step の制限時間 30 分にしている。

**通知**: 「先週の週次結果に無かった UI 違反」と agent の指摘を `ui-review-alert` Issue 1 件へまとめ、
両方無くなったら閉じる。warning の UI 違反も新しく出た週には通知される (前週から続く同じ違反は再通知しない)。

## UI 指摘のループ (検査 → 起票 → 修正 → 本番確認・2026-09-24)

以前は Issue に載るだけで、カードは人が手で起こしていた (2026-09-23 の agent の指摘 6 件のうち 4 件はカードに
ならなかった)。今は週次監査の中で `ui-findings.ts --sync` が指摘を **UI 指摘キュー**
(`data/page-quality/ui-findings-queue.json`) に記録し、未対応のものをカードにする。形は GSC カバレッジ
是正キュー (`gsc-coverage-remediation` の Phase 4) と同じ。判定は `lib/ui-findings.ts` の純粋関数。

1. **検査**: 機械検出 (`UI_METRIC_KEYS` の違反。key は `machine|<url>|<metric>`) と agent の指摘 (ページの種類ごとに
   1 件にまとめる。key は `agent|<template>`。表現が週ごとに変わるので文面では同一性を取らない) を取り込む。
   全URLの意味検査 (`TEMPLATE_LEVEL_METRICS`) は生成元を直す指摘なので、ページの種類 × 検査項目で 1 件
   (`machine|<template>|<metric>`・件数・最大値・URL の例 3 件) にまとめる。URL ごとに積んだ 2026-10-04 の週次で
   3,312 件・1.96MB になり、リポジトリ衛生の 1MB 上限を超えて全員のコミットが止まった。週次ボットのコミットは
   pre-commit を通らないので、commit 前に `check-repo-hygiene.cjs --staged --baseline` を掛けている。
2. **起票**: pending を検査項目ごと (agent の指摘はページの種類ごと) に 1 枚の `UI-FIX-<検査項目>-<日付>` カード (`[実行:sweep]`) にする。
   同じ項目のカードが開いている間と、統合・見送りの記録がある間は次を出さない。同時に開くのは 3 枚までで、残りはキューに置く。対象は `data/page-quality/backlog-batches/<ID>.txt`。
3. **修正**: 対話セッションで優先順位を見て選んだときに直し (2026-09-27 に日次の自動処理を停止)、`--mark-fixed` / `--mark-by-design` / `--mark-owner` で印を付ける。
   completion gate は `ui-findings.ts --assert-handled <batch>` (全件が pending でなく、done 以外は理由 note 付き)。
   オーナー判断が要るもの (デザイン方針・画像制作・外部契約) は `[実行:対話]` のカードを起票し `--card` で紐付ける。
4. **本番確認**: 次の週次で消えていれば done。`fixed` は **origin/main へのマージが修正より後で、監査の 30 分以上前**
   なら本番反映済みとみなし、それでも残っていれば pending に戻して再起票する (反映前は fixed のまま待つ)。
   done が再び出たら再発として pending。agent の by-design は 28 日で見直す (機械検出は観測中は保つ)。
   agent の確認が走らなかった週と、巡回でそのページを確認しなかった週 (`ui-review-latest.json` の `reviewedPages` に
   無いページ) は、agent の指摘を「消えた」と扱わない。

同期が失敗したら job を赤にする (握りつぶすと黙って止まる)。週次レビューの CI の健全性 (`weekly:audits` の ci-health) は本 workflow を
週次契約 (1 回の失敗・予定枠の未起動で通知) で見ている。手動カードが担当する指摘は `owner` + `card` で持ち、
そのカードが開いている間は起票しない。配線 (週次が同期して commit・ループがキューを commit) は
`__tests__/ui-findings.test.mjs` が固定する。

**Claude の指摘が描画前の撮影による誤検知のとき**は、撮影側 (`packages/ops/src/page-quality/lib/screenshots.ts`) を直すか by-design にする (2026-11-22 にカードの定型文から移した)。

## チャートの文字の検査と修正の振り分け (2026-09-25)

目盛りの数値が画面から切れる・凡例と目盛りが重なる・単位が重複する、といったチャートの崩れは
スクショを agent に見せるだけでは取りこぼす (縮小した全体像では 1 文字の欠けが読めず、判断も週ごとに揺れる)。
**文字の外枠の座標で機械的に判定し、UI 指摘のループに乗せる。** 検出は 2 系統:

| 指標 | 対象 | 判定 |
|---|---|---|
| `chart_text_issues` | ページに直接描く SVG チャート (D3・代表URL・ブラウザ) | 実フォントで描画された `<text>` の外接矩形が SVG の描画範囲から 2px 超出る (overflow: visible の SVG は除外) / 同じ SVG 内の文字どうしが小さい方の 25% 以上かつ 3px 四方以上重なる。チャートは画面に入ってから描かれるので `scrollThroughPage` で描かせてから測る (幅ごとの `responsive_layout_issues` も同じ) |
| `blog_svg_text_issues` | 記事に `<img>` で埋め込んだ静的 SVG (全記事・静的) | svg-lint の `findChartTextIssues` (文字幅の推定・回転と text-anchor を反映)。`lib/check-svg-text.ts` が記事チャート SVG を 1 枚ずつ取得して検査する。`<img>` の中身はブラウザ検査から見えないため |

2026-09-25 の本番実測 (代表URL 12 件 × 412/1440px): `/areas/13000` の積み上げ面グラフで縦軸の目盛りが
左に 4〜12px 切れているのを検出し、他の 11 ページは 0 件 (誤検知なし)。

**修正は 2 種類に分かれ、カード本文 (`chartFixGuide`) に手順を書く:**

- **部品を直す (agent)**: `chart_text_issues` は共有チャート部品の不具合で、1 部品を直せば同じ部品を使う全ページが直る。
  ページ単位ではなく部品単位で直し、長いラベルで描く回帰テストを足す。生成器が原因の `blog_svg_text_issues`
  (`generator-fix`) も同じで、`packages/svg-builder` を直す。
- **作り直すだけ (スクリプト)**: 生成器が既に正しい記事 SVG は、data JSON から作り直せば直る (`regen-fixes`)。
  `npx tsx .claude/scripts/blog/plan-svg-text-fix.ts @<batch>` が公開中の SVG と作り直した SVG の両方を検査して
  `regen-fixes` / `generator-fix` / `no-data` / `clean` に振り分け、反映コマンド
  (`regenerate-blog-svgs.yml` の slug 指定) を出力する。**R2 への反映はオーナー承認が要る**ので、ループは
  `[実行:ユーザー]` カードを起票して `--mark-owner` で紐付ける (勝手に dispatch しない)。

## 表示の意味の検査 (SITE-DISPLAY-SEMANTICS-AUDIT-01・2026-09-27)

レイアウトの崩れとは別に、ラベル・数値・用語の「意味」を 3 層で見る。違反は `UI_METRIC_KEYS` 経由で上の UI 指摘キューに入り、
カード本文に `semanticFixGuide` (定義単位で直す) が載る。

1. **定義 (コミット前・CI)**: `npm run validate:display-semantics -w @stats47/data-configs`。規約は `area-databook-standards.md` §7。
2. **全URL (静的・週次)**: `internal_jargon_terms` (内部用語の辞書 `INTERNAL_JARGON_TERMS`)・`unit_symbol_mixing` (同じページの `%` と `％`)・
   `abnormal_value_strings` (`NaN`/`undefined`/`Infinity`/`[object Object]`)・`same_shop_ad_duplicates` (同じ ASP 案件の別リンク。
   同じ href は従来の `ad_duplicate_count`)・`title_changed` (前回の週次 `latest.json` の `page_title` と比較。前回に無い URL は測らない)。
   画面に見える文字だけを見る (script・RSC payload と、Next.js が body の途中へ流すページの `<title>` は除く)。場所は `ui_findings` に出る。
3. **代表URL・variants (ブラウザ・412px)**: `small_text_count` (11px 未満の見える文字。SVG チャート内は `chart_text_issues` の担当なので除く)・
   `mobile_page_height` (ページ全体の高さ)。予算はテンプレート別。

   **線の格子 (LINE-GRID-COLUMN-01・2026-11-14)**: 代表URL・variants のブラウザ検査 (412px) が `line_grid_issues` (warning・予算 0) も数える。
   本文の列 (`shell-main` を含む `PanelGrid`) の中で、格子の外にあるパネル (`outside-grid`) と、パネルを含むセルが文章・見出しも直に持つもの (`mixed-cell`) を、描いた結果で見る。
   判定は `lib/line-grid-probe.mjs` の 1 か所で、手元の `npm run ui-theme:line-grid -- <baseUrl>` と共有する (複製しない)。手元の検査の既定の画面は `templates.ts` の `browserPages()` で、週次と食い違わない。
   違反は `UI_METRIC_KEYS` 経由で UI 指摘キューに入り、カードに `lineGridFixGuide` (パネルの並べ方を直す) が載る。検索結果がカードを空けて並べるだけで格子から外れていた実績から、検索・privacy・terms も variants に含める。
   本文の列の格子が無い画面 (`noColumn`) は対象外で 0 件。

4. **Claude のスクショ確認 (指摘止まり)**: `.claude/prompts/ci/page-ui-review.md` の「データの意味」の観点で、見出し・説明文と画面上の単位・値・グラフの形の食い違い、画面に出た内部用語を指摘させる (`__tests__/ui-review.test.mjs` がプロンプトの観点を固定)。

**直し方 (UI 指摘のカードはこの節を指す・2026-11-22 にカードの定型文から移した)**: 具体的な箇所は `LATEST.md` / 週次 `latest.json` の `ui_findings`、
該当 URL の全件は同じ `latest.json` の `violations` (`npm run state:pull -- page-quality` で `data/page-quality/live/` に取得) にある。
同じ指摘が同じテンプレートの多数の URL に出ていれば、ページではなく生成元 (テンプレート・カタログ・共通部品・AI 解説の生成) を直す。
内部用語は読者向けの言い換えに、`NaN`/`undefined` は値が無いときの表示 (「—」等) に、`%`/`％` はそのページの多数派に揃える。
`title_changed` は選定入力が変わっていないのに title が変わった場合だけ直す (選び方を決定的にする)。
文字の小ささ・ページ高さはテンプレート別の予算 (`page-quality-budgets.json`) との差で、予算を上げて閉じない。

**重さ**: 全コーパスで該当率を測ってから決めた (初回の実測は `page-quality-budgets.json` の各 note)。誤検知の出る規則は blocker にしない。

## UI 検査の判定 (誤検知を出さないための除外)

実装は `lib/measure-static.ts` (静的) / `lib/check-images.ts` (画像) / `lib/ui-probe.ts` (ブラウザ)。
除外条件はいずれも 2026-09-23 に本番で誤検知として実測したもので、各条件を外すとテストが落ちる
(`__tests__/ui-checks.test.mjs`)。

- **画像切れの対象は自サイトと R2 の `<img>` だけ**。ASP の計測ピクセルを取得すると広告の表示回数を水増しするので
  外部ホストは叩かない。`<picture><source>` はブログ図のスマホ版で、未移行の旧記事は 404 だが
  `ResponsiveArticleImage` が PC 版へ戻すので対象外 (規約で許容済み)。
- **代替表示がある画像の欠落は `degraded_images` (warning)**。特産品画像は `SpecialtyImage` が頭文字タイルへ
  切り替える。代替の実装を変えたら `check-images.ts` の `FALLBACK_IMAGE_PATTERNS` も直す。
- 空の見出しから読み込み中の仮枠 (`animate-pulse`) を除く (後から中身が差し込まれる)。
- 文字の切れは、枠の外へ**文字**が出ている場合だけ数える (地図タイルのはみ出しを除く)。ellipsis / line-clamp は意図した省略。
- タップ要素の重なりから、固定表示 (fixed/sticky。同意バナー等)、親に切り取られて見えない部分、
  閉じた `<details>` の中身を除く。折り返したインラインリンクは行ごとの矩形で比べる。
- ブラウザ検査は読み込み完了とフォント適用を待ってから測る (CSS 適用前は PC 用サイドバーが見えている扱いになる)。
- 関数を `page.evaluate` へそのまま渡すと tsx が差し込む `__name` で落ちるので、`evaluateLayoutIssues` が文字列化して評価する。

## 判定

閾値SSOTは `.claude/skills/analytics/performance-improvement/page-quality-budgets.json`
(既存のPSI用`budgets.json`とは別ファイル・別スキーマ)。`comparison: absolute`は単発閾値、
`delta_pct`は直近履歴 (`data/page-quality/metrics/history.csv`) からの増加率(%)を見る
(初回計測はdelta判定をskipし、退行扱いにしない)。取得不能な指標 (Playwright timeout等) は
`{value: null, reason}` で保存し、推測値で埋めない。閾値を変えるときは
`npm run page-quality:aggregate`で保存済みスナップショットを再クロールせず再評価できる。

## 記録

- **週次全件の生データは R2 `state/page-quality/`** (`latest.json` 約 10MB・URL ごとの `history.csv` は直近 84 日・
  `index.json`・`screenshots/`)。書き手は CI だけ。ローカルは `npm run state:pull -- page-quality` で
  `data/page-quality/live/` (gitignore) に取得し、管理画面と `page-quality:aggregate` は live/ を先に読む。
  git に置かないのは、2026-09-23 に初めて全件が完了したとき 6,229 URL の結果 (10MB) と同じ内容の snapshot (10MB) が
  git に書き戻され、リポジトリ衛生の 1MB 上限を超えたため。週次の実行開始時に前回分を R2 から読んで前回比に使う
- **git (`data/page-quality/metrics/`)** は集約だけ: `LATEST.md` (違反は上位 100 件まで)・
  `weekly-summary.csv` (テンプレート別の週次件数)・`ui-review-latest.json`。代表URL検査 (`page-quality:check`) の
  `latest.json` / `history.csv` はこれまでどおり git 側に書く

## 管理画面

`apps/admin/app/site/page-audit/` で読み取り専用のドリルダウン表示 (テンプレート別集計・
悪化ランキング・全URL現在値・トレンド)。既存の `/ops/quality` ページにも1行のキューサマリを追加している
(`apps/admin/lib/server/quality.ts` の `qualityQueues()`)。書き換え機能は追加しない。

## 広告・リンク重複の検出方法 (マークアップ変更なし)

広告リンクは `<a rel="sponsored">` (`TrackedAffiliateLink`の既存規約) とAdSenseの`ins.adsbygoogle`を
検出に使う。新しいdata属性は追加していない。重複は正規化した`href`の一致で数える
(`packages/ops/src/page-quality/lib/measure-static.ts`)。

## 会社ネットワークからの手動実行

`fetch()`は`packages/ops/src/page-quality/lib/http-dispatcher.ts`の`resolveDispatcher()`で
`HTTPS_PROXY`環境変数があればundici `ProxyAgent`を自動で使う(`local-environment.md`の
`resolveDispatcher`パターンと同一)。CIには`HTTPS_PROXY`が無いため通常のfetchのまま動く。
これが無いと会社Windows PCから本番へ直接fetchすると`SELF_SIGNED_CERT_IN_CHAIN`で全滅する
(curlはWindows証明書ストアを信頼するため気づきにくい)。

## 関連

- 既存のPSI/Lighthouse: `.claude/skills/analytics/performance-improvement/SKILL.md` (別系統・変更しない)
- URL/テンプレートSSOT: `apps/web/src/lib/url-policy.ts` / `apps/web/src/config/sitemap-segments.ts` (直接importせず、sitemap.xml経由で参照する)
- テスト: `npm run page-quality:test`

## 広告の配置のレイアウト確認 (ローカル・2026-10-31)

広告の配置を画面の幅ごとに目で比べるための撮影。週次の監査とは別で、判定も通知もしない。
`npm run dev:web:ad-preview` (広告の在庫を代わりの広告で満たす開発サーバー) のあと
`npm run layout:review` (`.claude/scripts/page-quality/layout-review.ts`) が、9 種類のページ × `VIEWPORTS` の 7 幅を撮る。
右レールが本文の下に積まれる幅では、今のまま・案 1 (積まれた右レールの広告を出さない)・案 2 (全幅の行にする) の 3 通りを撮る。
撮影は `.local/layout-review/latest/` (git にも R2 にも置かない) に置き、管理画面の「レイアウト確認」(`/site/layout-review`) で並べて見る。
