# apps/admin — 統合メディアコンソール (localhost 専用)

stats47 のローカル統合メディアコンソール。X / Instagram / note / Kindle の原稿・公開状態、
private Google Drive参考文献から既存コンテンツへの展開状況、
SNS 投稿状態、Geo契約、画像資産、ブログ SVG、調査カタログ、事業方針、プロジェクト現況を横断管理する。画面からSNS下書き本文・noteカバー制作・記事と画像の改善方針・候補画像・目視結果・図の型を保存できる。公開状態は既存の投稿工程が管理する。
2026-07-16 に旧 node:http + Vanilla JS 実装 (`.claude/scripts/gallery/`) から**完全移管** (旧実装は削除済み)。

**公開サイト `apps/web` とは独立**。Cloudflare 等へデプロイしない。リモート公開・認証・DB なし。

## 収益と施策の進捗

ホームから「収益と施策の進捗」へ進む。サイドバーは現在の領域を開く。領域名で開閉、「概要」で領域の説明へ移動する。メニュー検索は領域・枝・画面名・パスで絞り込める。

`/strategy/growth` は [基準分析](../../data/reviews/analyses/2026-12-23-adsense-tenfold.md) の施策 A01〜A74 と URL U001〜U136 を照合する読み取り画面。[年末の実行手順](../../.claude/skills/management/growth-levers/reference/year-end.md)に沿って12月23〜29日に集中実行し、2026年12月31日までに完了を確認する。減少86 URL は24日、残り50 URL は25日までに照合する。原票の実行状態は backlog・annual、改善の採否は improvements、広告の試験条件は実験台帳を引き続き使う。ここでは対象ごとの証拠と判断の履歴を足す。見送りを成功に含めない。

1. `npm run growth:track` で期日順の先頭10件、`-- --all` で未決全件、`-- --id A41` で根拠と履歴を見る。週次監査が保存済みの4週を再集計し、`data/business/growth-weekly.json` に観測を追記する。同日の再実行では当日分の集計を更新し、個別の判断履歴はすべて残す。週次取得の欠測時は採否を保留する。
2. Claude Code への依頼文は `npm run -s growth:track -- prompt --id A41` で1件ずつ出す。集計はコマンドで済ませ、担当エージェントと effort は既存の定義に従う。親だけが記録する。原票と実際の差分を確認し、次の例の値を置き換える。確認後に `--dry-run` を外す。記録先は `data/business/growth.json`。判断と原票の更新を同じ変更として残す。

```sh
npm run growth:track -- record --id A41 --state working --decision "比較県候補を確認" --evidence "確認した版とファイル" --next "県別集計を再検算" --due 2026-12-24 --dry-run
```

3. `working` 準備、`blocked` 保留、`released` 公開確認。過去の公開日は `--date YYYY-MM-DD` で指定する。公開後は日付順に `d14` 到達性、`d28` 比較群との差、`d56` 収益と制作原価を記録する。標本不足は保留し、理由と次の確認日を残す。年内に公開した分も年明けの検証日を保持する。
4. 検証完了は `verified`、見送り・中止は `stop`。この2つだけ `--next` と `--due` を省く。判断には数値・対象期間・次の投資判断、証拠には週報または公開URL・原票ID・検査結果を記す。公開を伴わない調査は調査結果を検証した時点で閉じられる。再開は新たに `working` を追記する。公開後の継続検証は同じ番号を使う。

## 起動

```bash
npm run admin              # http://127.0.0.1:4747/ (root から。Ctrl-C で停止)
PORT=5000 npm run admin    # ポート上書き
```

- **bind は 127.0.0.1 固定** (`next dev -H 127.0.0.1`)。0.0.0.0 / LAN に公開しない。
- エージェントが起動する場合は `run_in_background: true` + Ready polling (前面 sleep 禁止)。
- dev モードで常用する (ビルド不要・ジョブ履歴はプロセス内 = 再起動で消える現行仕様)。

## 画面

メニューの正本は `data/business/domains.json` (`lib/nav-registry.ts` が読む)。画面の一覧はホーム (`/`) と、領域ごとの概要 `/domains/<id>` で見る。ここには複製しない。URL の転送は持たない (旧 URL は 404)。 左メニューの最上部には作業の入口が 5 つある (`WORK_ENTRIES`。今日の判断・アクセスを調べる・記事とデータを作る・公開と配信を確かめる・結果を残す)。既存の画面を作業の順に束ねるだけで、画面と領域は増やさない。 その下の領域は普段は見出しだけに畳み、入口に無い画面を開いたときだけその領域を開く (`openGroupTitle`)。
コンテンツは種類ごとに管理する。自サイトの中身 (ランキング・テーマ・ブログ) は `/site`、外に出す媒体 (note・Kindle・SNS) は `/channel` に画面があり、4 つの型 (参照型など) は各画面の絞り込みで選ぶ。型 × 媒体の件数の表は `/strategy/expansion`。

「管理」領域の画面が読むデータは次のとおり。

- `/ops/workflows`: `.local/ci/workflows.json` (GitHub から作り直す手元の写し。git に置かない)。`npm run ci:workflows` (`.claude/scripts/ci/workflow-catalog.mjs`) が `.github/workflows/*.yml` と GitHub の実行履歴から作る。全 workflow の名前・目的・起動条件・cron・有効/無効・直近の実行と、定期実行のものの健全性 (不発の検出・30 分超の cancelled は失敗に数える) を 1 画面に出す。`preadmin` と週次監査 `ci-health.sh` も同じコマンドを呼ぶ
- `/ops/quality`: 品質の残欠陥と鮮度、R2 配信データの鮮度
- `/ops/agents`: agent・skill のモデル/effort 割り当て、Claude の生成ループの費用、エージェントが読む記憶 (`.claude/memory`)
- `/ops/mac-schedule` `/ops/auth` `/ops/mcp`: Mac の定期実行、ログインと資格情報、MCP の接続状況 (MCP の用途の正本は `.claude/config/mcp-servers.json`)

## 構成

```
app/            管理画面 + api/** (Route Handler) + media/ (ローカルファイル配信)
components/     共有 (console-nav / async-state / media-preview) + ページ別
components/admin-ui/  組み立て部品 (TableFrame / DataTable / DataGrid / TrendChart / PanelCard / StatCard / StatusBadge / LinkCard。公式 chart.tsx の写しもここ)。layout-primitives.tsx は Stack / Grid / Section
components/content/note-covers-browser.tsx  shadcn Table + TanStack Table v8で制作ID/分類/状況を検索・比較。表示条件はURLに保持
components/content/note-cover-production.tsx  制作内容・目視確認のフォーム。方針と制作仕様の表示・ダウンロード
lib/nav-registry.ts  左メニューの定義 (SSOT) と現在地判定。表示は公式 Sidebar (components/console-nav*.tsx)
lib/client/     fetch wrapper (SWR 等は使わない)
lib/contracts/  読み取りAPI DTO + Zod schema
lib/content-operations/ 各チャネルSSOTの正規化 + 決定的監査 (書込なし)
lib/server/     server-only read model (project-root / posts / collectors / ...)
tests/          unit + integration (Vitest) / e2e (Playwright)
```

- **UI**: Tailwind v4 (CSS-first・`app/globals.css`)。部品は公開サイトと同じ `@stats47/components`、色・角丸は `@stats47/ui-theme` (2026-10-28)。
  規約・検査は `.claude/rules/ui-components.md`「管理画面 (apps/admin) の UI 規約」 (`npm run admin-ui:check`)。
- fs / child_process を使う route は `runtime="nodejs"` + `dynamic="force-dynamic"` + `Cache-Control: no-store`。
- project root は `lib/server/project-root.ts` が一元解決 (`STATS47_PROJECT_ROOT` env で上書き可、
  `package.json name === "stats47-monorepo"` を検証)。

## SSOT (このアプリはミラー・複製 store を作らない)

| データ                   | SSOT                                                                                                                     | 扱い                                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| SNS 投稿台帳             | `data/sns/posts.json`                                                                                                    | ID台帳・画像一覧から確認。既存store経由で本文を保存。次週案の個別承認は下記の専用経路                        |
| note編集メタ / 本文      | `.claude/scripts/note/catalog/` (git TS) / R2 `note/<vertical>/<slug>/`                                                  | `/channel/note` は正規化表示のみ。`note-published-urls.json` は派生で手編集しない                                                |
| Kindle設計 / 原稿 / 出品 | `products.kindle-books` / `manuscripts/<id>/` / `data/products/kdp/listings.json` / `data/products/kindle-archives.json`              | `/channel/kindle` は突合表示のみ。ローカル成果物とR2 revision、KDP状態を別々に表示                                               |
| 参考文献展開             | `data/source-inventory/` + Theme/Japan/survey/blog/note/Kindle/SNSの既存SSOT + `contents/blog/`・`docs/31_note記事原稿/` | `/data/references` は制作単位×12チャネルを実行時に重複排除し、context-onlyも全件集約する。原本・OCR・crop・Drive IDは読まない |
| IG 予約                  | `data/sns/instagram-w*-schedule.json`                                                                                    | 次週案の個別承認時のみ予約処理がGitHub側を更新。通常は差分表示だけ                                                                               |
| ローカル素材             | `.local/r2/sns` / `.local/ogp-pilot`                                                                                     | `/media` で配信 (読み取り)                                                                                              |
| X 成功時刻               | `.local/sns-gallery-state.json`                                                                                          | 投稿agentが更新し、adminは残枠表示のために読む                                                                                   |
| 配信素材                 | R2 (`storage.stats47.jp`)                                                                                                | 公開 URL で読む。list しない                                                                                                     |
| dashboard                | state JSON / metrics CSV / docs md                                                                                       | 読み取り専用ミラー (`lib/server/dashboard.ts`)                                                                                   |
| 調査カタログ             | `data/themes/research/public-dashboards.json`                                    | 読み取り専用ミラー (`lib/server/dashboard-catalog.ts`)                                                                           |
| KPI                      | `data/business-plan/kpi-tree.json` (`data/business-plan/plan/metrics.json` から生成)                                       | 派生した KPI ツリーの読み取り専用ミラー (`lib/server/kpi.ts`)                                                                     |
| 資産列挙                 | `packages/ops/src/media/gallery-collectors.mjs` + `svg-classify.mjs`                                                        | **CI 静的ギャラリーと共有 — 削除禁止**。`lib/server/collectors.ts` (+ .d.ts) 経由で import                                       |

## SNSのID台帳

`/channel` と `/channel/{x,instagram}` で画像一覧 / 台帳表示を切り替える。IDは既存の `posts.json` を使い、別台帳を作らない。
ID検索 (`#1109`、`1109,1110,1111`)、本文・キー・template検索、媒体・投稿状態・画像の型の絞り込み、予約順、24件ごとのページ送りに対応。表示条件はURLに保持し、日時はJSTに統一する。
「展開候補」 (`/channel?scope=candidates`) は予約前の下書きを表示。出どころ（新しい型の追加企画 / 既存素材）、準備状況、型で絞り込み、企画名も検索できる。
候補の `planning`（企画名・出どころ・整理日・確認用画像の区別・確認事項）と `material_keys`（媒体/ドメイン/元ディレクトリキー）は同じ投稿IDの行に保存する。
確認用プレビューは `assets.role=thumbnail` で保全し、投稿用 `media_path` には設定しない。公開前に投稿用画像・本文・出典を確認する。
未登録素材の整理は `node .claude/scripts/sns/reconcile-materials.mjs --input /tmp/materials.json --report /tmp/plan.json`（dry-run）、適用は `--apply`。
入力は `{platform, domain, content_key, batch:"YYYY-MM-DD"}` の配列で、`title/caption/origin/note` は任意。正確なファイル・既知の別名・素材キーで既存IDへ紐付け、曖昧なら停止。
削除済み素材も元IDへの所属を維持し復活させない。新規行は承認待ち・日時なしで登録し、画像はprivate R2、動画はDriveに実体とSHAを保全する。既存本文・状態・予約日時は変更しない。
画像と本文を開くと下書きだけ編集できる。未保存で閉じる際は確認し、保存エラーでも入力を残す。予約済み・投稿済みは閲覧用。
画像は投稿IDに紐づくprivate R2正本を優先する。移行前の画像と動画はGoogle Driveを読み、既存のローカル/R2配信候補も表示する。家計レシート・県図鑑・順位乗換も型で絞り込める。

note家計の媒体展開は同じ投稿IDの`production.input`で固定数値・原記事・renderer/フォント・出力SHAを辿る。投稿用画像を先に表示し、`thumbnail`のnote原図は参考素材として末尾から選べる。投稿詳細の「原図と媒体別レイアウト」で原図と各ページを比較する。確認用素材は投稿用レイアウトの見本に含めない。

### SNSの表現比較とリンク別計測

`/channel/image-templates/review#experiments` で内部見本を比較し、`PATCH /api/sns-experiments` で各案の評価・確認項目・理由・実測作業分を `data/sns/experiments.json` に保存する。企画の版と描画物のSHA-256を再確認し、変更時には保存を拒否する。企画の採否・投稿ID・投稿状態は変更しない。描画と評価の分担は [SNSコンテンツ設計](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md) に従う。過去の素材は `#shared-assets` から使用先に移動できる。

`/channel#referrals` は国内28日間の流入元と、同期間の取得に成功した `sns-inbound` のリンク別内訳を表示する。未取得と該当行なしを区別し、リンク別内訳を媒体合計に足さない。

`/channel#next-week` は[次週案の制作と承認](../../docs/10_SNS戦略/01_SNSコンテンツ設計.md#次週案の制作と承認)の入口。`POST /api/sns-next-week` は同一接続元から、ID・審査した版・操作・確認の４項目だけを受け付ける。固定の `book-next-week.mjs` が再照合して予約する。任意のコマンド・日時・ファイル・本文は渡せない。

## 安全ガード

- APIは原則GET。SNS投稿とnoteカバーの編集は `PATCH /api/posts/:id/caption` の下書き本文と `PATCH /api/note-covers/:key/production` の制作内容・確認結果 (2026-10-14 オーナー指示)。審査と画像管理の例外は各節を参照。同一origin・loopback・JSON限定、ID/内容/版を検査し、古い画面からの更新を拒否する。SNSの予約/公開/削除済み投稿は編集できない
- writerを呼べるのは `posts-store.ts` の `saveDraftCaption` と `note-cover-production.ts` の `saveCoverProduction`。後者は元画像/入力の実在確認と正確な候補版の照合を行い、コピー/方針変更で採用を解除する。noteへの反映は制作側の既存公開工程で行う。品質改善の限定writerは `content-quality.ts` と共有 `packages/ops/src/media/workspace.mjs`。その他の書込・子プロセス起動は `tests/unit/read-only-contract.test.ts` が拒否する
- **ファイル配信**: decode → resolve → relative 検査 → **realpath 後再検査** (symlink 脱出拒否) → regular file のみ。Range 200/206/416
- 個別制作物をTODOへ二重登録しない。`audit:content-operations` が `K-Sx-xx` / `NOTE-ARTICLE-*` /
  `SNS-POST-*` 等の個別カードを拒否し、システム課題・自動化・横断意思決定だけをbacklogに残す
- CORS ヘッダなし (same-origin のみ)。エラー応答は `{error}` のみ (stack/credential を返さない)

## UI の変更を検証する

- 「アクセスを調べる」(`/site/page-audit?tab=decline`) で、検索が減った URL を表示減・順位低下・CTR 低下・着地後の失速・計測不足に分ける。重ならない 28 日どうしだけを比べ、判別の条件は `lib/search-decline.ts` に置く。1 ページを開くと、分析記録の処置・対照、原票の期日、全 URL 検査の指摘を元の記録から読む。画面に処置や期日を書き写さない。県内版の公開時期別の比較は `/site/municipality-rankings`。
- 「サイト → ページ品質」(`/site/page-audit`) で、指摘の原因と状態を絞る。週次の非検出と修正後の確認は分ける。状態変更は `.claude/scripts/page-quality/ui-findings.ts` 経由で行う。
- 変更前のローカル広告プレビューを起動し、ルートで `npm run layout:review -- --baseline --pages ranking,pref-theme --widths 390,768,1440`。変更後は同じ引数から `--baseline` を外す。別ポートは `--base-url http://127.0.0.1:3367`、別の作業ツリーで起動した版は `--revision <コミット>` を指定。途中失敗時は直前の索引を維持する。撮影はローカルのみ、保存期間は `config/local-resources.json` に従う。
- 「レイアウト確認」(`/site/layout-review`) で同一 URL・同じ幅の画像と広告枠を確認する。赤は代替表示で、自動広告の配信状況や実際の視認率は計測できない。判断の根拠は「参考サイト」と既存の品質記録に残す。
- 「公開前後の比較」(`/site/page-audit?tab=impact`) で公開日を指定。公開週を除き、直前4週と翌週から4週、または5〜8週目の4週を比較する。詳細表示や指標追加は同じ対象画面の国内1,000 PVあたりでも読む。広告は端末別のサイト全体、GA4 は国内全端末・画面種別で集計。地域選択は `detail_open/search`、地図や表とは分離。テーマ指標の追加は既存の `theme_kpi_switcher` の延べ回数。取得失敗や該当行なしは欠測。公開週・検索流入・広告配信条件の違いに注意し、採否は既存の改善原票で判断する。

## 収益改善の週次確認

1. ホームの AdSense 推定収益と前週差、国内 GA4 の訪問数を確認する。集計窓と出所を確認してから、掲載面の週次比較で調査対象を選ぶ。方法は事業戦略 §4.1 と `growth-levers` に従う。
2. `/strategy/revenue?tab=pages` は公開ページ索引に、GSC 確定7日の完全一致URL、国内 GA4 28日のパス、全世界 GA4 の広告連携7日のページIDを結ぶ。週次取得が同じ GA4 応答から明細を作り、非公開 R2 の `metrics/page-revenue/v2/` に週と掲載面 CSV の SHA 別で保存・読戻しする。認証は起動時の環境変数またはリポジトリ直下の .env.local の R2 接続3項目を一組で使う。過去の未収録、権限不足、母数ゼロを区別する。明細を公開 Git に出さない。県別の市区町村ランキングと地図は公開条件を満たすパスだけを索引に補う。照合率は全世界の掲載面合計に対する、現行索引と結合できた行の比率。過去分は `node .claude/scripts/metrics/fetch-adsense-page-types.mjs YYYY-Www --private-only` で補完する。既存の掲載面 CSV と一致した週だけを扱い、既存明細の不一致時は停止する。旧版は比較用に保持。
3. `/ads/layout` は枠全体の実績を参照する。同じ枠の画像ごとに収益を加算しない。`/site/page-audit?tab=impact` では公開日を指定し、公開前と公開後1〜4週・5〜8週の国内表示とクリックを同じ型・端末で比べる。公開設定、送客先や投稿内容は変えない。
4. `/strategy/effects?id=施策ID` で現在の期限と週次判定の根拠を確認。再評価があればそちらを優先。施策の状態と期限の正本は improvements.md、実施記録は領域別 improvement-log。管理画面から自動で採否を確定しない。
5. `npm run weekly:audits -- --only revenue-decisions` で同じ計算を再現できる。週の不一致・欠測や集計終了から14日超では施策選定を止める。個別明細の取得失敗は週次取得の警告とページ別画面で確認。閲覧時のキャッシュは最大5分。

## 検証

```bash
npm run type-check --workspace=apps/admin
npm run lint --workspace=apps/admin        # Next / TypeScript / hooks lint（生成物は除外）
npm run test --workspace=apps/admin        # Vitest unit fixture + 実SSOTのread-only integration
npm run audit:content-operations           # SNS / note / Kindle / 参考文献展開のSSOT横断監査 (errorで失敗)
npm run build --workspace=apps/admin
cd apps/admin && npx playwright test       # desktop/mobile E2E。参考文献の12チャネル・filter・ページ送りも検証
```

生成先は通常dev=`.local/next-admin-dev`、E2E=`.local/next-e2e`、build/start=`.next` に分離する。
起動中のdevとbuildで同じwebpack chunkを上書きしないための契約で、`run-next.mjs` と
`playwright.config.ts` が `NEXT_DIST_DIR` を設定する。

## 共通事業方針の表示

「戦略」→「共通方針」(`/strategy/policy`) で、Obsidian vault正本(`.claude/共通事業方針SSOT.md`)から配布されたHARM・判断の問い・原則を読み取り専用表示する。全画面共通の表示ではなく、この専用ページだけに置く。同じ配布版をエージェントも参照する。`npm run admin` の起動前に `policy:check` が内容の整合性（正本があれば最新版との一致も）を検査する。正本更新後はObsidian vaultで `npm run policy:sync`。個別適用は `.claude/shared-policy/application.json`、収益モデルとKPIは既存戦略が正本。

## 記事・画像の改善管理

統計画像の文言は4媒体共通の[画像内テキスト規約](../../.claude/rules/chart-image-copy.md)に従う。管理画面の共通ルールには `packages/ops/src/media/image-copy.mjs` の同じ方針を表示し、ランキング見本のPNG生成前に定型説明の再混入を検査する。詳細な定義・制作条件・出典記録は保持し、画像内には必要な条件を短く1回だけ示す。

- 型の見本 (`/channel/image-templates`): 左側は「目的 → 図の形」の二階層だけを選ぶ。右側は型ごとに固定した代表統計を使い、note・サイト・X・Instagramの4媒体を並べて確認する。「比較する題材」や記事の大量選択は置かない。共通ルールは見本の下へ、編集はshadcn標準Sheetへまとめる。未保存の編集は分類切り替えで保持し、ページ移動・再読込では警告する。
- 画像ライブラリ (`/channel/image-library`): 型の画面の「この型の使用先」から同じ型・目的で絞り込み、記事・投稿の実画像、原本、固定入力、旧新比較、確認結果、候補・採用履歴を管理する。カバーは既存の専用制作画面で扱う。
- 記事・投稿の改善 (`/channel/quality`): 本文・画像・配置・導入・出典・リンクの改善を、既存のnote/SNS台帳と結合して管理する。

型分類と代表統計の少数の固定カタログは `lib/image-template-basics.ts`、実画像の解決は `lib/server/template-statistical-samples.ts`、表示は `components/content/template-statistical-preview.tsx` が所有する。分類は型カタログから導出し、記事数や画像の登録・分類状態に依存しない。代表統計は家計支出の10分類・最高気温・エンゲル係数の推移などの実統計を使い、架空の値へ置き換えない。家計は検討済みの名古屋市・青森市・札幌市を維持し、主見本以外は「ほかの検討見本」で開く。現在の共通試作は4:5（1080×1350）1枚。古い寸法の実画像は「参考図・形式調整前」と明示し、固定した参照元を4媒体で共有しても各媒体の資産登録・採用済みとは扱わない。未制作は「サンプル画像を準備中」、代表統計未決定は「代表統計を選定中」とし、無関係な記事画像で穴埋めしない。型の検討は代表統計から始め、使用先の画像修正は型が決まってから行う。
ランキング画像の指標・単位・出典・表示桁は `data/metrics/<key>.ts`、入力は正典R2 `app/stats/<key>/values.json` に接続する。e-Statカタログは取得対象のメタ情報を管理し、配色は指標の `visualization` が正典。サイトは生成した `item.json` の同設定を読み、画像は同じ authored 定義を読む。`lib/template-ranking-data.ts` が代表年とSHA固定の参照を持ち、更新時は入力の同一性・年・全47県・単位・同順位を検査する。地図の塗りと凡例はサイトと同じ `resolveChoroplethScale` で解決し、SVG builderへ解決結果を渡す。発散の中心・対称範囲・反転・区分境界を画像側で再計算しない。棒の軸は指標の `visualization.barDomain` と共通 `resolveBarDomain` に接続する。既定の `extent` は全47県の実測最小〜最大を使い、`zero` は0を含む範囲、`fixed` は最小・最大を丸めず反映する。画像の軸目盛り・目盛線は既定で表示せず、0を含まない範囲は短い「範囲：最小–最大」で示し、最小値は端点でも残す。値が収まらなければ生成を止める。省略時の既定値も型パッケージで一元管理し、サイトの点図用 `comparisonDomain` と混用しない。型画面の参照情報も同じ定義から派生し、家計の検討済み画像は維持する。

基本形ページのURLは `purpose` / `template` / `q` のみ。旧 `topic` / `medium` / `sample-<媒体>` / `ratio-<媒体>` / `selection` / 媒体充足条件は除去し、記事を選ばず同じ型へ戻す。使用先へのリンクは型・目的と `returnTo` を渡す。分類待ち・用途確認待ちは画像ライブラリへ案内する。

ランキング3型の見本PNGはprivate R2 `media-workspace/images/<sha>.png` に固定保存する。`lib/template-ranking-assets.ts` は保存済みPNGと根拠manifestの参照（bucket/key/SHA/bytes）を持ち、GETは照合済みPNGだけを返す。閲覧時には生成・保存しない。元データの私有コピー、描画SVG、PNG、生成コードのcommitとソース、実行環境は同じR2のSHA付きオブジェクトとして保全する。入力や型を改訂するときは `npm run samples:publish --workspace apps/admin` で3型を確認し、`-- --apply` で明示保存する。全ファイルの保存後照合が成功してからGit参照を一括更新する。4媒体は同じ保存PNGを共有し、採用・公開状態は変更しない。

折れ線・テーブル・積み上げ棒の見本は `packages/svg-builder` の共通生成処理を呼び、文字配置・凡例の折り返し・列幅の修正を引き継ぐ。外枠は1080×1350で共通化し、内部の描画幅を340に指定して縮小表示でも読める文字サイズを保つ。生成manifestには実行時ソースの本文・SHAと未コミット変更の有無も残し、commitだけから復元できると誤認させない。

「構成 → 積み上げ棒」は国税庁「酒のしおり」の2008・2013・2018年度、酒類8区分の販売数量構成比を使う。公開済み記事の固定入力JSONと出典JSONをSHA照合し、年度・区分の重複、欠測、負値、年度合計0を拒否する。`npm run samples:publish:composition --workspace apps/admin` で生成確認し、`-- --apply` でPNG・SVG・入力・出典記録をprivate R2へ保存する。参照は `lib/template-composition-assets.ts`。元の公開済みSVGは参考図として保持する。

「推移 → 折れ線」は `lib/template-trend-line.ts` の名古屋市・エンゲル係数（2007〜2024年、二人以上の世帯）を4媒体共通の1080×1350で表示する。R2の指標観測値から18年分を抜き出し、全国平均や愛知県全域の値として扱わない。年順・欠測・重複・単位を検査し、欠測を補間して結ばない。縦軸は指標の `trendDomain` をサイト共通 `resolveNumericDomain` で解決し、固定範囲の逸脱を拒否する。公開済み全国グラフは参考図として残す。`npm run samples:publish:trend --workspace apps/admin` で生成確認し、`-- --apply` でPNG・SVG・全観測値入力・根拠をprivate R2へ保存する。照合後の参照は `lib/template-trend-assets.ts`、GETの共通読出は `lib/server/template-sample.ts` が所有する。既存ランキングのPNGはこのコマンドで更新しない。

「ランキング → 棒グラフ」は `lib/template-ranking-bars.ts` の共通基本形を4媒体で表示する。代表統計は2024年の最高気温（日最高気温の月平均の最高値）。`lib/template-ranking-data.ts` に固定した正典R2入力のSHA・バイト数を照合し、全47県から上位5県・下位5県を順位のまま抜粋する。全47県共通の実測最小〜最大・同じ青の横棒を縦積みにした1080×1350の1枚。軸目盛りと目盛線は置かず、順位・県名・薄い背景の棒・右端の数値を分離する。公開済みnoteの最高気温図とInstagramの副業者割合図を下部に固定表示し、既存の読みやすい配置を参照できるようにする。`GET /api/template-samples/maximum-temperature-bars` は保存済みR2のPNGをSHA照合して返し、記事・画像・投稿台帳を書き換えない。照合失敗を旧図への置換で隠さず、エラーにする。原本の修正・採用・公開は別工程。

「ランキング → テーブル」は `lib/template-ranking-table.ts` が同じ実統計の上位10県を順位・都道府県・数値の3列で描画する。棒や軸は置かず、県名は左、数値は右に揃える。全47県の入力検査とSHA照合は棒グラフと共用し、`GET /api/template-samples/maximum-temperature-table` から4媒体共通の1080×1350 PNGを表示する。既存の食品支出の参考図も追加見本として保持する。

運用記録は `data/content-operations/quality.json`、図の方針は `image-templates.json` と各JSON Schema。公開URL/本文/投稿状態の正本を複製しない。画像索引 `image-inventory.json` は検証済み記事manifestから派生する。未回収・未照合を「画像なし」「再生成可能」と扱わない。

**派生データの置き場 (2026-10-18 オーナー判断: 画像は R2)**: 在庫索引 (`image-inventory.json`)・Web 画像索引 (`web-image-inventory.json` と `web-images/`)・SNS 画像の移行記録 (`image-migration.json`) は git に置かず、正本を private R2 の `state/content-operations/` にする (有料記事の画像名・SHA を含むため公開 R2 には置かない)。手元では git 管理外の `data/content-operations/live/` に置く。画面を使う前に `npm run media:state:pull` で取得し、`media:inventory -- --all --apply` などで作り直したら `npm run media:state:push` で戻す。未取得のまま開くと画像ライブラリは空に近く、`media:check` は索引に依存する照合だけを省略する (CI はこの状態で動く)。候補画像・入力根拠はprivate R2 `media-workspace/{images,inputs}/<sha>.*` に保存する。

「ランキング → タイルマップ」は `lib/template-ranking-tile-map.ts` から公開済みnote・サイトの `packages/svg-builder/src/charts/choropleth.ts` を直接呼び、同じ実統計の全47県を表示する。北海道の2×2、県ごとの縦横、沖縄の分離を残し、等サイズの正方形へ再配置しない。タイル面積は実面積・人口・値の大小を表さない。色と区分・凡例は指標定義をサイト共通の尺度処理へ渡して解決し、文字の明度調整と列島配置は既存描画処理を共有する。`GET /api/template-samples/maximum-temperature-tile-map` から4媒体共通の1080×1350 PNGを表示する。公開済みの住居費割合note・焼酎支出Instagramの原本と公開先を「公開済みの基準画像」に並べ、旧参考図も保持する。型の整理は先に公開済みの代表画像と生成処理を確認し、既存の良い配置を継承してから行う。

型の方針は `image-templates.json`、運用・確認記録は `quality.json` と各JSON Schemaを正本とする。方針保存時は版と旧方針を残し、旧条件の候補は再確認にする。型が決まってから使用先の画像を順次修正し、生成・目視確認・採用・公開は別の工程として進める。基本形の表示や使用先の紐付けでは原本・候補・公開画像・投稿状態を更新しない。SNSの全47県表示契約も保持する。

同じ図の使用先は、画像ライブラリの「同じ図の使用先」で管理する。`ImageView.comparison` は原本SHA（不明なら画像ID）を既定とし、同じ型・目的・掲載範囲の図を一致根拠付きで関連付ける。保存先は `quality.images[IMG].comparison`（key/title/reason/sharedChannels）。記事名・入力ファイル名だけで異なる図をまとめない。明示した媒体だけ共通画像を利用でき、専用画像を優先する。共有元を保持し、共有先での資産登録・採用・公開済みを推定しない。楽観ロックと型・目的・掲載範囲・管理名の整合を検査する。この使用先管理を基本形の選択へ逆流させない。

画像ライブラリは画像ID・原本SHA・R2所在・使用先・元データ・旧新画像・320px比較・候補履歴を保持する。分類案・失効した分類・元データ未回収は確認待ちとして扱い、未取得を「画像なし」「再生成可能」に置き換えない。候補画像・入力根拠はprivate R2 `media-workspace/{images,inputs}/<sha>.*` に保存する。既存家計の制作記録や `previewOnly`、全項目・現行候補の条件も維持し、旧原図や分割図を現在の共通型として自動採用しない。

### 分類・改善台帳の契約

使用箇所のIDは `IMG-<ownerとfileのハッシュ>` を維持する。物理画像の所在は `assetKey`、同じ原本の使用先は `relatedImageIds` で辿る。分類変更で画像IDを振り直さず、原本・投稿台帳・カバー台帳を複製しない。

| 項目 | 正本・責務 |
|---|---|
| 使用箇所（本文/noteカバー/OGP/SNS等） | 元記事・投稿・画像索引の `usage`。配置先の事実 |
| 役割（統計図/表紙/出典/案内等）と図・画像の型 | 共通契約 `packages/ops/src/media/classification.mjs`。手動確認は `quality.images[IMG].classification` と `templateId` |
| 確認の根拠と履歴 | `classification` の原本基準SHA・理由・確認日時と `classificationHistory`。元画像が変われば `stale` |
| 個別の改善方針・現画像の維持判断 | 同じ画像レコードの `policy` / `assessment`。現画像の確認は原寸・320px・内容の照合と理由を必須化 |
| 共通の制作方針・媒体別方針 | `image-templates.json`。見た目の型・旧名対応・目的・構成の語彙は `packages/ops/src/media/taxonomy.mjs`、カード・素材の既定定義は `catalog.mjs`。SVG生成方法は型の分類軸にしない。noteカバーは既存カバー方針のみ |
| 候補・採用 | 同じ画像レコードの `revisions` / `candidateId` / `approvedId` とprivate R2。採用と公開は別の状態 |
| 改善キュー・分類件数・棚卸し不足 | 正本を結合して毎回派生。件数や残件を別の手書き台帳へ複製しない |

`unclassified` は互換用の未割当値で、制作の型には含めない。型一覧から「用途・型の確認待ち」へ移動でき、旧URLも改善キューへ接続する。`queue` / `role` / `usage` / `template` / `purpose` / `selection` / `image` で確認位置を共有する。キューは重複あり（例: 分類・原本・入力の3つが不足する画像）なので件数を合計して総画像数にしない。

分類は `recorded`（使用先契約や明示されたスライド役割）、`suggested`（名前・旧カタログからの案）、`confirmed`（根拠付き確認）、`pending`（未割当）、`stale`（元画像変更）を区別する。記事テーマ・caption・寸法・`image-N`だけで図の型を決めない。人が確認した割当を自動分類で上書きしない。分類の確認は画像品質の合格を意味しない。新規の型は共通定義・役割・方針・対応テストを一緒に追加する。

統計図の `templateId` は見た目の型（棒グラフ・テーブル・折れ線・散布図・地理形状の地図・タイルマップ等）とする。ランキング・比較・推移は `classification.purpose`、上位下位・全47県等は `classification.selection`、媒体は使用先、SVG/PNGは形式として分ける。棒の長さで量を読むものは棒グラフ、行と列で項目・数値を読むものはテーブル（補助の棒があっても表が主ならテーブル）。カード・表紙・素材は既存の用途別方針と専用カバー台帳を維持する。

旧 `ranking` は目的へ、SVG/媒体別の同じ図形は共通型へ統合する。目的・題材だけで型を確定しない。旧台帳・索引は互換読込し、曖昧な割当は確認待ちへ残す。旧方針と分類は履歴に保存し、IMG ID・原本・入力・使用先・候補実体を維持する。型・目的・構成・方針は候補の確認条件に含め、変更後は旧候補を自動採用しない。分類保存は目的と構成（未確認も明示可能）の語彙検査を通し、制作依頼にも同じ分類を渡す。

分類未確定でも改善方針だけ保存できる。現画像を維持する判断と候補の採用は、分類・原寸・320px・内容の確認を伴う。維持判断の保存前には原本の実体とSHAを再照合する。原本・型・方針・固定入力の変更後は以前の確認を完了扱いにしない。分類が未確認・失効している候補は採用不可。表紙・出典カードも同じ方針・候補管理を使用し、noteカバーは制作ID付きで既存専用画面へ送る。

本文manifest未回収/索引の版不一致/SNS素材一覧未登録/Web本文索引エラーは「棚卸し待ち」に残す。素材一覧が空のSNSに限り、記事・投稿の改善画面で「画像・動画なし」を根拠付きで確認できる。投稿が変わればこの確認も失効する。統計図の入力確認は数値JSON/CSVの所在を見ており、本文や完成SVGだけで入力保全済みとはしない。全入力が足りるか・再生成できるかは個別に検証する。

`media:check` は全画像の分類状態・役割/型整合・作業キューの網羅・参照ID・履歴・孤児・棚卸し待ちの使用先を検査する。`media:test` は分類/元画像変更/競合書込/採用拒否の振る舞いを検査する。PRの常時実行ジョブ `contract-tests` で実行し、台帳だけの更新も対象とする。未分類・未保全の存在は作業キューで追い、台帳の破損や取りこぼしは検査失敗にする。

新規SNS画像は `sns-assets/<platform>/<id>/<role>-<order>/<sha>.*` のprivate R2正本へ保全する。従来の `sns/` は配信コピー。既存note本文/カバーのR2正本は維持し、旧Driveはハッシュ一致を確認した画像だけ移行する。元画像の削除はしない。

```bash
npm run media:inventory -- --all --apply
npm run media:inventory:web -- --all --apply
npm run media:migrate -- --all --verify-existing --apply
npm run media:prepare -- --id IMG-...
npm run media:check
npm run media:test
```

inventory/migrateは `--apply` なしで保存しない。移行結果は `image-migration.json`、元画像未取得・内容不一致・通信等の未照合を区別する。prepareは正本をSHA照合して新しいOS一時ディレクトリへ復元し、固定入力とrenderer参照を記したrequest.jsonを出力する。復元は再生成成功を意味しない。数値入力不足は回収してから制作する。

Web索引は `web-image-inventory.json` と `web-images/*.json` の小分けファイルで保持し、読込時に各ファイルのSHAを照合する。Web索引は公開ページ台帳とR2の生成manifest・本文参照から派生する。変更のない記事はキャッシュを使い、リモートの全面再照合には `--refresh` を付ける。OGPのmanifestに残るSHAと、実画像を取得したSHAを区別する。本文SVGは対応JSON・source JSONを照合し、埋込SVGは固定本文の範囲から復元する。上流URLだけでは当時の入力を保全したことにしない。素材のGit所在、外部URL、生成記録なし、使用箇所未照合も一覧に残す。棚卸し範囲は画面に表示し、未照合を「全画像の品質確認済み」と扱わない。

書込APIは `PATCH /api/content-quality`、`PATCH /api/media-library/:id`（`plan`=分類確認+方針、`policy`=方針のみ、`assess`=現画像の確認、`review`=候補の確認）、`POST /api/media-library/:id/candidate`、`PATCH /api/media-templates/:id`。同一localhost Origin、入力schema、楽観ロック、保存ロック、画像サイズ/形式、R2 readbackを検査する。採用で公開面は変更しない。

本文画像の型を試すときは、各型の代表例を原寸と320pxで比較してから全件に広げる。画像検索は改善方針も対象にし、`?q=MOBILE-PILOT-01` で試作対象を再表示できる。個別方針と記事の配置・本文の不一致は同じ品質台帳に記録し、見た目だけの改善で記事全体を確認済みにしない。

`node node_modules/tsx/dist/cli.mjs .claude/scripts/media/render-article-pilot.ts --spec <OS一時領域/spec.json>` は `media:prepare` の復元物からランキング・地理形状地図・散布図の640×960候補を生成する。specは `{id,directory,kind,dataFile,title,subtitle,unit?,xLabel?,yLabel?,focusNames?,changes}` の配列（最大9件）。`kind` は `ranking` / `map` / `scatter`。既定はローカル試作のみ。`--register --admin http://127.0.0.1:4757` を付けると、PNG・SVG・固定数値入力・地理データ・生成条件・コードSHAをprivate R2へ保存し、管理API経由で候補登録する。数値は復元物のSHA、47県の集合、年・単位を検査し、PNGは200KiB以下を必須にする。元出典の正しさと過去の復元一致率は別途評価する。自動採用・公開はしない。

候補の入力根拠の `supplied.sourceData`（JSON文字列）を解析し、`frozenBundle` のR2キーを辿ると、`inputs[].text` に固定ファイル、`sample` に描画条件、`geometry` に当時の地理データ、`renderer` にコード本文とSHAがある。最新値で補完せず、その版のコードと入力を復元して再試作する。媒体別方針の版が変わったら旧候補は再確認する。
