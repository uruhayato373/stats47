# Cloudflare コスト改善ログ (agent 用詳細)

一覧・status の真実源は `.claude/todo/improvements.md`。ここは検証コマンド・仮説・期日の詳細ログ。
記入テンプレ: `.claude/rules/evidence-based-judgment.md` §改善ログ記入テンプレ。

`### 判定` セクションは `.claude/scripts/lib/effect-verdict/` の閾値エンジンが upsert する。
判定・根拠データ・閾値 SSOT・ガード・再現コマンドの 5 項目が必ず出る。ガードが 1 つでも
hit していれば `effect/pending` に留まり、確定ラベルは付かない。

計測データの置き場: 日次 usage は `.claude/state/metrics/cloudflare/`、月次・週次 snapshot は
`reference/{monthly,weekly}-snapshots/`、閾値は `reference/budgets{,-daily}.json`。

### R2-STORAGE-01 R2容量のsiteScope分離と再増加検知

- **観測日**: 2026-08-24
- **比較元**: `.claude/state/metrics/cloudflare/snapshots/{2026-08-19,2026-08-22}.json`
- **bucket差分**: アカウント合計 +6,817,934,632 bytes。内訳は stats47 +211,516,897、
  doboku-note -707,638,925、doboku-note-archive +7,314,056,660、stats47-cache 0。
  アカウント増加の最大siteScopeはdoboku-note-archiveで、stats47単独の増加ではない。
- **stats47直接実測**: S3 ListObjectsV2で11,392,548,695 payload bytes / 53,085 objects。
  2026-08-20T17:56:32.044Z以降に更新された現存objectは634,412,512 bytesで、上位は
  `app/blog` 246,000,331 bytes、`incremental-cache` 360,122,060 bytes、
  `estat-api/stats-data` 17,595,007 bytes。これは上書きを含む更新量で、純増値ではない。
- **保持判定**: `gis/**`、`app/**`、`ges/**`、`note/**`、`video/**`は保持規約対象。
  ISRは3世代 / 2,198 objects / 343.44MBで、保持上限4世代以内。allowlist済み旧prefixは0 objects。
- **削除候補**: 投稿後30日超のMP4 2本 / 22.7MBのみ。削除しても無料枠超過を解消しないため、
  本診断では削除せず、週次`cleanup-r2-sns-videos.yml`の対象として維持する。
- **再増加alert**: アカウント合計18GB超に加え、stats47 bucket 12.5GB超を独立metricとして追加。
  ISRは`audit-incremental-cache.ts --keep 3 --assert-max 4`をデプロイ後・週次に継続する。
- **再現コマンド**:
  `npx tsx packages/r2-storage/src/scripts/r2-du.ts --depth 2` /
  `npx tsx packages/r2-storage/src/scripts/audit-incremental-cache.ts --keep 3 --assert-max 4` /
  `npx tsx packages/r2-storage/src/scripts/r2-retention.ts` /
  `npx tsx packages/r2-storage/src/scripts/cleanup-posted-sns-videos.ts`
- **判定**: stats47の診断工程は完了。無制限ISR蓄積は再現せず、アカウント超過は別siteScopeを含む。
  stats47側の削除可能量は22.7MBで解消に足りない。`R2-STORAGE-01`は、doboku-note-archiveの
  保持方針をオーナーが判断するまでactiveに維持する。

### [R2-STORAGE-01] 容量の再実測 (2026-10-11)

- **実測**: `data/cloudflare/history.csv` の r2_storage_gb は 2026-09-26 33.368、10-02 33.338、10-09 33.635 GB。2 週間の増加は +0.27 GB
- **再現コマンド**: `awk -F, '$1>="2026-09-26"{print $1,$13}' data/cloudflare/history.csv`
- **判定**: 判定しない。doboku-note-archive の保持方針 (許容か削減か) をオーナーが決めるまで想定効果値を置けない。削減なら削除量を根拠に `[target: -N GB]` 付きの別行で起票し、許容なら理由と見直し期日をここに書く

- **2026-10-13**: R2-STORAGE-01 を期限超過のまま上限 10 件を塞いでいたため、オーナー指示で improvements.md の active から外し backlog `R2-STORAGE-01` へ移した。effect ラベルは付けていない (未確定)。

### [CF-CPU-URL-01] 市区町村ランキングのクエリ URL をやめ、Workers CPU 時間の課金を下げる

- **観測日**: 2026-11-13 (オーナーの依頼で Cloudflare の請求画面と Workers Observability を内部ブラウザで読んだ)
- **請求の実測**: 請求書は 08-15 $9.61 (IN-75314451)、09-15 $11.40 (IN-79313194)、10-15 $29.02 (IN-83898043)。今サイクル 10-15〜11-13 (30/31 日) は使用料 $30.00 で、全額が Workers CPU ms (合計 1.53B、込み分 30M)。Workers Standard Requests は 3.26M で $0。請求画面の「支払い請求可能な使用量」に R2 の行は無かった。
- **日次記録との一致**: `data/cloudflare/snapshots/` の `workers.totalCpuTimeUs` を 10-15〜11-11 で合計すると 1,453,236,022 ms (CPU が null の日 1 日)。請求画面の 1.53B (11-13 まで) と同じ桁で、日次合計を請求の先行指標に使える。
- **内訳 (直近 24 時間。Workers Observability の `$workers.cpuTimeMs` 合計。2026-11-13 15:20 JST 頃取得)**: 合計 68,479 秒 / 58,392 リクエスト。`/municipalities/ranking/` を含む URL 22,369 秒 (32.7%)、そのうち `pref=` 付き 15,697 秒 (22.9%)・`page=` 付き 3,804 秒 (5.6%)・`q=` 付き 65 秒。`_rsc=` 付き 7,289 秒 (10.6%)。UA 別は PerplexityBot 12,757 秒、bingbot 6,601 秒、YandexBot 5,769 秒、MJ12bot 1,216 秒、SemrushBot 1,166 秒。entrypoint 別は CachedApp 60,996 秒。`/municipalities/ranking/*` と `/ranking/*` の 1 リクエスト平均は約 1.5 秒。
- **構造**: 全国版 `app/municipalities/ranking/[rankingKey]/page.tsx` が force-dynamic で `searchParams` (q・pref・page) を読み、`pageHref()` と `<form method="get">` がクエリ付きの URL を出していた。HTML キャッシュ (Workers Cache) のキーはクエリを含む。171 指標 × 47 県 × ページ送りの URL がクローラーから辿れた。
- **競合する説明と絞った理由**: (a) R2 の読み取り増 — 請求が $0 なので課金の原因ではない。(b) リクエスト総数の増加 — 3.26M で込み分 10M の内側。(c) 人間の閲覧増 — UA 別でクローラーが上位を占める。ただし 1 描画が 1.5 秒かかること自体 (R2 JSON の展開と parse、1 描画内の重複読み) は別の要因として残っており、今回は触っていない。
- **対応**: 原則「サーバーが描き分ける違いはパス。`?` はサイト内検索だけ。ページ送りと自治体名検索は URL に載せない」(2026-11-13 オーナー決定)。全国版から searchParams を外して 1 指標 1 URL にし、旧 `?pref=` `?page=` `?q=` は middleware で 301。送客のない MJ12bot・SemrushBot・DotBot・AhrefsBot・YandexBot を robots.txt で止める。
- **デプロイ日** 2026-11-14 19:51:45 JST。6a24a11e6 を含む #1272 (be1f64727) の [Deploy 43586103817](https://github.com/uruhayato373/stats47/actions/runs/43586103817) が成功。
- **想定効果**: [target: -3,800,000 ms/日] 根拠: `page=` 付き 3,804 秒/日が描画なしの 301 に変わる分。`pref=` 付き 15,697 秒/日の削減は、県別パスへ移った後の拠点ごとのキャッシュの効き方で決まるので想定値を置かない。
- **検証コマンド**: 内部ブラウザで dash.cloudflare.com を開いた状態で、Workers → stats47 → Observability のクエリを `$workers.scriptName = stats47`、`$workers.event.request.url includes "pref="` (同様に `page=`)、計算 `sum($workers.cpuTimeMs)`、期間 24 時間で実行する。日次の合計は `node -e "const s=require('./data/cloudflare/snapshots/<日付>.json');console.log(s.workers.totalCpuTimeUs/1000)"`。
- **当初の判定条件** **[仮説]** クエリ URL が消えれば `pref=`・`page=` 付きの CPU は 301 の分 (1 件あたり数 ms) まで下がる。**検証期日**: 本番反映の 3 日後。**期日後の判定**: `page=` 付きが 400 秒/日未満なら仮説支持。1,900 秒/日以上残るなら、robots と 301 を守らない UA を UA 別集計で特定し、Cloudflare の WAF カスタムルールを次の手にする。
- **再発防止**: 日次の閾値検査に `workers_cpu_ms` (warning 4,500 万 ms/日・critical 8,000 万 ms/日) と請求サイクルの累計ペース検査を追加。R2 容量の 2 ルールは請求 $0 の実態に合わせて info に下げた。Cloudflare 側の予算アラートは $3.00 の 1 件だけ (今サイクル 1000%) で、段階化はオーナーの許可待ち。
- **引き継ぎ (2026-11-22 棚卸し・backlog `CF-CPU-SURGE-01` を閉じた)**: 先読み (`_rsc`) の割合は 11-20 に 3.4% まで下がり、先読み停止は効いた。OCN 回線 (ASN 4713) から約 3 秒に 1 回アクセスする 1 端末 (10-16 の CPU の約 33%) が消えたかは未確認。この節の観測で Observability を読むときに、同じ ASN・UA の件数と CPU も取り直す。消えていなければ、レート制限の案をオーナーの承認に回す (人の閲覧の可能性を否定できないまま遮断しない)。

#### 2026-12-20　反映を確認。CPUの効果測定は CF-CPU-FOLLOWUP-01 で継続

公開中の `/municipalities/ranking/total-population` について `?page=2`・`?pref=13`・`?q=Tokyo` がすべてクエリなしへの301。robots.txt の対象5種も確認した。反映待ちの原票は終了し、計測は既存の追跡に統合。Workersの直近の対象別CPUを取得できておらず、301や全体CPUから削減量は判定しない。取得可能になったら上記の照会で同じ24時間の `page=`・`pref=` を分離し、11-13の内訳と比べる。

```sh
for query in page=2 pref=13 q=Tokyo; do curl -sSI "https://stats47.jp/municipalities/ranking/total-population?$query" | grep -Ei '^HTTP/|^location:'; done
curl -fsS https://stats47.jp/robots.txt
```

### [CF-CPU-ISR-01] R2 を読む動的 route を実行時 ISR にし、同じ URL の描き直しをやめる

- **観測日**: 2026-11-21 (内部ブラウザで Workers Observability の telemetry query を直接呼んだ。期間は直近 24 時間)
- **請求の実測**: 09-15 $11.40、10-15 $29.02、11-15 $43.71 (11 月分の内訳は Workers CPU 1,736,181,623 ms で $34.74。リクエスト課金は $0)。親セッションが請求書と GraphQL から取った値。
- **内訳 (24 時間・`sum($workers.cpuTimeMs)`)**: 全体 45,821 秒 / 60,421 件。`/ranking/*` 17,273 秒 (37.7%・1 件平均 1.19 秒)、`/areas/*` 15,869 秒 (34.6%)、`/municipalities*` 4,975 秒 (10.9%)、`_rsc=` 付き 1,539 秒 (3.4%)。
- **フル描画 (1 件の CPU が 200 ms 超) の数え方**: `/ranking/*` は 9,710 回・3,100 URL (1 URL あたり 3.1 回/日)・平均 1,674 ms。拠点 (colo) は 116 か所に分かれ、(URL, 拠点) の組 9,163 ≒ 描画回数。版 (デプロイ) ごとに分けると、同じ版の中でも 7,702 回の描画に対して URL は 2,972 で、同じ URL を拠点ごとに描き直していた。`/areas/*` も同じ形 (8,551 回 / 4,315 URL)。
- **原因**: 9 route (`/ranking/[rankingKey]`・`/areas/**` 5 本・`/municipalities/ranking/[rankingKey]`・`/category/[categoryKey]`・`/survey/[surveyKey]`) が `revalidate = 86400` を持つのに `generateStaticParams` が無く、Next.js では `ƒ` (毎リクエスト描画) だった。Workers Cache (拠点ごと・1 日・デプロイで全消し) だけが効いていた。Next.js 公式は、実行時の ISR に空配列か force-static が要ると書いている (https://nextjs.org/docs/app/api-reference/functions/generate-static-params 、2026-11-21 確認)。2026-06-22 の notFound 固着の修正 (#504) で関数を外し、規約に「ƒ でも ISR キャッシュされる」と書いたのが始まり。
- **競合する説明と絞った理由**: (a) クローラーの増加 — リクエスト数は 9 月下旬から 1 日 8〜10 万件で横ばい (親セッションの GraphQL)。(b) 1 描画の重さの増加 — 10 月の段の上がり方の一部はこれで説明できるが、Observability の保持が 7 日で当時の route 別の値は取り直せない ([仮説] のまま。下の「未確定」)。(c) 毎回描画 — 本番で同じパスを Workers Cache を避けて 2 回取ると 2 回とも 2.4〜2.8 秒で `x-nextjs-cache` が付かない。ブログ (`generateStaticParams` あり) は `x-nextjs-cache` が付く。手元の `next start` では空配列にすると 2 回目が `HIT` で 5〜10 ms。
- **対応 (ブランチ `fix/cf-cpu-isr`)**: 9 route に空配列の `generateStaticParams`。主データの読み取り失敗は例外を投げる (ISR に「見つかりません」を保存しない)。`open-next.config.ts` に memory queue (期限切れの描画の作り直し)。再発防止に契約テスト・ガードの直し・route 別 CPU の日次記録と閾値・smoke の ISR 検査。
- **デプロイ日**: 2026-11-21 (#1292 のマージ 13:0x UTC・Deploy to Cloudflare Workers の run 44907074313 success。オーナーの指示「今日のリリースに含める」)
- **反映直後の観測 (2026-11-21 13:23 UTC)**: Workers Cache を避けたクエリ付きで 8 route を 3 回ずつ取った。1 回目 MISS・2 回目以降 HIT または STALE で、title はすべて正常。ただし同じページを続けて取ると毎回 `x-nextjs-cache: STALE` になり、Observability ではデプロイ後の数分で `x-isr: 1` 付きの HEAD (memory queue の描き直し) が 31 件・合計 49 秒あった。Next.js 16.4 はエントリの寿命を incremental cache の `get()` が返す `cacheControl` から読むが、`@opennextjs/aws` 4.1.12 はそれを返さず、描いた isolate 以外では寿命 1 秒とみなされる (`node_modules/next/dist/server/lib/incremental-cache/index.js` の `calculateRevalidate` と、`@opennextjs/aws` 4.2.0 の `adapters/cache.js` の `recordCacheControl` を読んで確認)。上流の 4.1.14 の修正「pages rendered on demand being reported as stale one second after they were written」に当たる。`@opennextjs/cloudflare` を 1.20.18 へ上げる PR #1293。それまでは応答は軽いが裏の描き直しで CPU の削減が出ない (以前より悪くはない)。判定期日は #1293 の反映から数える。
- **#1293 の反映 (2026-11-21 14:24 UTC・#1294・Deploy の run 44912177082 success・オーナーの指示「今日もう一度出す」)**: `@opennextjs/cloudflare` 1.20.18 (`@opennextjs/aws` 4.2.0)。Workers Cache を避けて 3 route を 4 回ずつ取ると、1 回目 MISS・2〜4 回目はすべて HIT (STALE は出なくなった)。Observability (14:25〜14:26 UTC) では `x-isr` 付きの HEAD が 0 件、`/ranking/*` の HIT の要求は 4 件で CPU 合計 5 ms、フル描画は 7 回・7 URL (デプロイ後の最初の 1 回だけ)。HIT の応答に 1〜2 秒かかるのは R2 から ISR のエントリを読む待ち時間で、CPU ではない。smoke の ISR 検査を `ISR_CHECK_STRICT=1` にした。
- **判定期日 (改)**: 2026-11-24 (#1294 の反映の 3 日後)。日次 snapshot の `workers.totalCpuTimeUs` (11-22〜11-24) と、Observability の `/ranking/*`・`/areas/*` の 1 URL あたりのフル描画回数を、上の [target:] と比べる。
- **想定効果**: [target: -15,000,000 ms/日] 根拠: 直近 24 時間の `/ranking/*` と `/areas/*` のフル描画は 19,323 回・30,532 秒。ISR が効けば描画は「版ごとに URL 1 回」になり、この 24 時間 (版 2 つ) では 9,567 回。1 回の CPU が変わらなければ 30,532 × (1 − 9,567 / 19,323) ≒ 15,100 秒/日の削減。月額は約 $27 → 約 $18。デプロイが多い日は効果が減る (1 版増えるごとに約 7,000 URL × 1.7 秒)。
- **検証コマンド**: 日次 snapshot の `routeCpu` (`node -e "const s=require('./data/cloudflare/snapshots/<日付>.json');console.log(JSON.stringify(s.routeCpu.routes.slice(0,3)))"`)。CI の token が Observability を読めない間は、内部ブラウザで dash.cloudflare.com を開き `POST /api/v4/accounts/<id>/workers/observability/telemetry/query` に `packages/ops/src/cloudflare/route-cpu.mjs` の `planQueries` の本文を投げる。日次の合計は `totalCpuTimeUs`。
- **判定**: effect/pending。**[仮説]** 反映後は `/ranking/*` と `/areas/*` の 1 URL あたりのフル描画が「版の数 + 1」以下になる。**検証期日**: 本番反映の 3 日後。**期日後の判定**: 1 URL あたりの描画回数が版の数以下なら支持。3 を超えたまま残るなら、(1) 応答に `x-nextjs-cache` が付くか (smoke の ISR 検査) (2) memory queue の作り直しが Workers Cache に阻まれていないか (3) R2 の incremental cache への書き込みが失敗していないか (Worker のログ `Failed to set to cache`) の順に調べる。
- **未確定**: memory queue の再描画は手元の workerd で動かせていない (worktree では OpenNext のバンドルが sharp の解決で止まった)。反映後に `x-nextjs-cache: STALE` の次の要求が新しい描画になるかを確かめる。10 月の段の上がり方 (10/8・10/13・10/19) のうち、1 描画の重さの増加の分は未計測 (`CF-RENDER-CPU-01`)。
- **同時に分かったこと**: 11-20 (UTC) のフル描画 CPU の UA 1 位は自前の `stats47-page-quality-audit/1.0` (9,564 秒・その日の 21%)。週次の全 URL 巡回が毎回描画を引き起こしていた。ISR 反映後は 1 回目以外は数 ms になるので、反映後の週次で取り直す。
- **判定の実行 (観測日 2026-11-24・予定タスク `stats47-cpu-isr-judge`)**: **保留**。反映後の日次 snapshot (11-22・11-23 UTC) がまだ無い。日次 workflow の最後の成功は 11-22 22:40 UTC の run (11-21 分を作成) で、11-23 の定時 run はこの時点で走っていない。オーナーの Mac の `.env.local` には `CLOUDFLARE_API_TOKEN`・`CLOUDFLARE_ACCOUNT_ID` が無く、`fetch-usage.mjs --date` で手元から取れなかった。11-15 の snapshot も欠けている。
- **反映前の基準 (snapshot の `workers.totalCpuTimeUs`・stats47 のリクエスト数)**: 11-14 55,421 秒 / 113,455 件 (0.49 秒/件)、11-16 41,176 / 148,926 (0.28)、11-17 41,847 / 104,146 (0.40)、11-18 33,797 / 72,947 (0.46)、11-19 27,898 / 67,415 (0.41)、11-20 46,235 / 108,830 (0.42)。6 日平均 **41,062 秒/日・0.40 秒/件**。反映日の 11-21 は 29,984 秒 / 92,893 件 (0.32) だが、13〜14 時 UTC の反映をまたぐので判定には使わない。
- **月額の見込み**: 反映前の平均のままなら 41,062 秒 × 30.4 日 ≒ 12.5 億 ms、無料枠 3,000 万 ms を引いて **CPU 約 $24/月** (Workers Paid の基本 $5 は別)。想定どおり −15,000 秒/日なら 26,000 秒/日 ≒ **約 $15/月**で、目標 (月 $5〜10) にはまだ $5〜10 届かない見込み。
- **次の一手 (提案のみ・実装しない)**: 自前の品質監査クローラー `stats47-page-quality-audit/1.0` の巡回を絞る (backlog `CF-CPU-FOLLOWUP-01` の 2)。理由: (1) 11-20 のフル描画 CPU の 21% (9,564 秒) で、ISR 後も長い裾の URL は監査が版ごとの最初の訪問者になりやすく、描画を自分で起こしている (2) 利用者の品質に触れずに減らせる (3) 自前の設定変更で済み、`CF-RENDER-CPU-01` (描画を軽くする) より小さく速い。描画の軽量化は、ISR 後の 1 URL あたりの描画回数を見てから。
- **再判定**: 11-22・11-23 の snapshot が develop に入った後 (日次 run 2 回分)。比べるのは上の基準 41,062 秒/日・0.40 秒/件。

### [CF-CPU-FOLLOWUP-01] 地図の組み合わせの巡回（2026-12-19）

- [根拠と再現条件](../../reviews/analyses/2026-12-19-pc-ads-and-traffic.md)。24時間の地図CPU 68,417,800 ms（31.8%）、約86,082 URL。同一UAが地図CPUの93.4%。1時間窓では地図が総CPUの5.1%と変動が大きい。
- GETフォームに変更し、条件ごとのリンク列挙と先読みを抑制。公開前のため効果未判定。既知URLの再巡回は残りうる。日次の `routeCpu.map` と `html` を確認し、反映日を除いて前後14日以上の同曜日で比較する。地図のCPUと全体負荷が下がり操作に問題がないかを確認。欠測は保留。自動遮断は行わない。

### [CF-CPU-FOLLOWUP-01] 県別の市区町村ランキングを毎回描画から実行時 ISR へ（2026-12-28）

- **デプロイ日**: 2026-12-28 17:22 JST (PR #1516・`deploy-workers.yml` run 52252482770)。
- **請求**: 11-15 $43.71、12-15 $22.99。12-15〜12-26 の従量は $21.40 で、このままなら税込約 $77 の見込み (別セッションが請求画面と Workers Observability を読んだ値。以下の実測も同じ)。
- **実測 (2026-12-28 時点の直近 24 時間)**: 全体 101,969,698 ms / 138,138 件。`/municipalities/ranking/<key>/<県コード>` が 67,517,747 ms (66%・7 日間では約 63%)。CPU 200 ms 超のフル描画は 57,900 回・約 26,800 URL (1 URL 約 2.2 回)・1 回約 1.16 秒。応答した Worker の版は 2 つ。12-24〜25 は 95,958 回 / 33,033 URL (約 2.9 回)。
- **原因**: この route だけ `force-dynamic` のままで、CF-CPU-ISR-01 の対象から漏れていた。その後に県別ページを 720 指標・32,787 ページまで公開した。
- **対応**: 空配列の `generateStaticParams` と `revalidate = 86400`。公開中の指標の配信値が無い・読めないときは notFound にせず投げる。契約テストの許可リストから外し、ISR 必須の route に加えた。smoke の ISR 検査に代表 URL を足した。
- **手元の確認 (`next build` + `next start`・公開 R2)**: 同じ URL の 1 回目 MISS 0.48 秒、2 回目 HIT 約 4 ms。R2 が 500 / 404 を返す間はページも 500 で、保存されない (復旧後の 1 回目は MISS・200、2 回目 HIT)。存在しない指標・県コードは middleware が 410 を返す (page 側の 404 は単体テスト)。OpenNext・Workers 上の動作は未確認。
- **想定効果**: [target: -36,000,000 ms/日] 本番反映が 1 日 1 回のときの値。根拠: ISR の置き場は版ごとなので描画は「版の数 × URL」まで減る。(57,900 − 26,800) 回 × 1.16 秒 ≒ 3,600 万 ms/日 (単価 $0.02/百万 ms で月約 $22)。**版が 1 日 2 つなら上限は 53,600 回で、この 24 時間からの削減は最悪 7% (約 500 万 ms/日・月約 $3) にとどまる。** 反映の回数を減らすことが効果の前提になる。
- **増える費用 (R2)**: 1 ページの保存は HTML + RSC で約 0.7〜1.0 MB (北海道は約 3.8 MB)。約 26,800 URL で 1 版 約 27 GB、`r2-isr-gc.yml` が残す 3 世代で約 80 GB = 月約 $1.5。書き込みは 1 版 約 26,800 回で、1 日 1 版なら月約 80 万回 = 約 $3.6 (無料枠を使い切っている場合)。単価は $0.0185/GB 月・$4.50/百万回 (https://developers.cloudflare.com/workers/platform/pricing/ 、2026-12-28 確認。既存契約の保存単価は 2027-03-15 まで $0.015)。1 日 2 版だと書き込みが倍になり、CPU の削減を打ち消しうる。
- **反映後の判定 (反映の 3 日後)**: Observability で URL が `/municipalities/ranking/<key>/<5桁>` のものを 24 時間分、反映前と同じ条件で数える。(1) 1 URL あたりのフル描画が「版の数」以下 (2) 県別の CPU 合計 (3) `data/cloudflare/history.csv` の `r2_class_a_ops` と `r2_storage_gb` の増加 (4) 同じ期間の版の数と URL 数。(1) が版の数を超えるなら、smoke の ISR 検査、Worker のログ `Failed to set to cache`、期限切れの作り直しの順に調べる。(3) の費用が (2) の削減を上回るなら保存する範囲を見直す。
- **判定**: effect/pending。
- **変わる挙動**: 配信値を R2 だけ更新したときの反映は最大 24 時間遅れる (全国版と同じ)。地図の境界データの取得に失敗したときは、画面に失敗を書いて「地図を読み直す」を出す (下の軽量化で変更。失敗は保存されない)。
- **追加の対応: 描画の軽量化 (2026-12-28)**: 県内地図の境界データを HTML に埋め込むのをやめ、全国版と同じ部品で、地図が画面に近づいたときにブラウザが `/api/mf-topo/<県>` から読む。手元の `next start` で同じ 60 URL (10 指標 × 6 県) の初回描画を前後で測ると、サーバーの CPU は 146 → 34 ms/件 (−77%)、HTML は平均 787 → 345 KB (北海道 1,966 → 452 KB)。境界データは県ごとに 1 URL で、本番の 2 回目の取得は `cf-cache-status: HIT` (2026-12-28 確認)。
- **[仮説]** Workers でも 1 描画の CPU が同じ割合で減るなら約 0.27 秒で、版が 1 日 2 つの最悪 (53,600 回) でも県別の CPU は約 1,450 万 ms/日になる (反映前 6,752 万)。**検証コマンド**: 上の「反映後の判定」と同じ集計で、フル描画 1 回の平均 CPU を見る (200 ms を下回る描画が増えるので、閾値でなく `x-nextjs-cache: MISS` で数える)。**検証期日**: 反映の 3 日後。**期日後の判定**: 平均 0.5 秒以下なら支持。超えるなら、順位表と構造化データの描画の内訳を測る。上の R2 の見積もりは軽量化前の容量なので、同じときに実測で取り直す。
- **反映の方針 (2026-12-28 オーナー)**: デプロイは可能な限り少なくし、更新を済ませてから最後に 1 回出す。反映が減ると、描き直しの主因は `revalidate` の 24 時間になる。延ばすと県別の値の反映がその分遅れる (`data-refresh.yml` は Workers Cache だけを消し、ISR の保存は消さない) ので、24 時間のまま変えていない。
- **途中の実測 (2026-12-31・日次の計測 `cloudflare-usage-daily.yml` run 52856698304)**: 反映後で最初の丸 1 日の 12-29 (UTC) は全体 44.1 百万 ms・193,194 件 (0.23 秒/件)。反映前の 24 時間 (上の実測) は 102.0 百万 ms・138,138 件 (0.74 秒/件) で、差は −57.9 百万 ms/日 (想定 −36 百万 ms/日)。日次では 12-24 151.2、12-25 163.1、12-26 122.7 百万 ms。12-27 は欠測、12-28 (73.7) は反映をまたぐので使わない。値は各日の run のログ (`data/cloudflare/history.csv` の行は 12-24 まで)。
- **2 日目の実測 (2027-01-01・run 53050577443)**: 12-30 (UTC) は 62.7 百万 ms・266,423 件 (0.24 秒/件)。1 件あたりは 12-29 と同じ水準だが、件数が 193,194 から増え、しきい値 45 百万 ms を超えた。反映前の 24 時間の 102.0 百万 ms からは −39.3 百万 ms。R2 の保存は 154.9 GB。サイクルの累計は 1,347 百万 ms・推定 $31.34 (日割りの予算 $10.16)。
- **3 日目の実測 (2027-01-02・run 53211952465)**: 12-31 (UTC) は 66.7 百万 ms・291,562 件 (0.23 秒/件)。反映前の 24 時間から −35.3 百万 ms で、3 日の平均は −44.2 百万 ms/日。1 件あたりの CPU は 3 日とも 0.23〜0.24 秒でそろった。しきい値 45 百万 ms は 12-30・12-31 と続けて超えたので、上の条件どおり判定は effect/pending のまま経路別に分ける。Class A は 121,916 回、R2 の保存は 164.2 GB。サイクルの累計は 1,414 百万 ms・推定 $32.68 (日割りの予算 $10.48)。次の本番反映は新しい版になり、ランキングの約 1.5 万ページの最初の描画と保存が加わる。
- **増えた費用の途中の値**: R2 の保存は 12-24 の 90 GB から 12-29 の 142 GB。Class A は 12-28 に 110,267 回、12-29 に 55,192 回。請求サイクル (12-15〜) の累計の CPU は 1,284 百万 ms・推定 $30.09 で、日割りの予算 $9.84 を超えたまま (#1451)。
- **途中の判定 (2026-12-31)**: effect/pending のまま。丸 1 日が 1 点だけで、経路別の CPU (`routeCpu`) は token の権限が無く取れていないので、減った分がすべてこの route によるとは確かめられない。検証期日は 2027-01-02 の週次レビュー。12-30 と 12-31 の値も 45 百万 ms 以下なら想定の達成として判定し、超えた日があれば `routeCpu` を読める経路で経路別に分ける。
