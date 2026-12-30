/**
 * R2 の key ごとの区分表 (書き込みの止めが引く唯一の表)。
 *
 * - class: "regenerable" (git・観測値・原典から作り直せる生成物) / "authoritative" (R2 が唯一の正本)
 * - origin: "ci" (GitHub Actions の workflow が書く) / "mac" (オーナーの Mac で作って書く)
 *
 * 根拠は `.claude/rules/r2-storage-design.md` (URL→R2 キー対応表・ルート直下・保持ポリシー) と
 * `.claude/rules/data-storage.md`「データ分類」。根拠に「作り直せる」と書いていない prefix は
 * 推測で regenerable にしない。表に無い key は未登録として authoritative と同じ扱い (安全側) にする。
 *
 * 削除の allowlist (RETENTION_TARGETS / PROTECTED_PREFIXES) は隣の `r2-retention.ts` が持つ。
 * この表は「上書き・削除してよいか」と「どこから書いてよいか」を引くための別の軸で、保持の判断はしない。
 */
import { SITE } from "@stats47/types";

export type R2DataClass = "regenerable" | "authoritative";
export type R2WriteOrigin = "ci" | "mac";

export const R2_PUBLIC_BUCKET: string = SITE.r2Bucket;
export const R2_PRIVATE_BUCKET: string = SITE.r2PrivateBucket;

export interface R2KeyClassRule {
  bucket: string;
  /** "/" 終端の prefix、または単独ファイルの exact key */
  prefix: string;
  /** prefix の中をさらに絞る条件 (key 全体に当てる)。同じ prefix の行より優先する */
  pattern?: RegExp;
  class: R2DataClass;
  origin: R2WriteOrigin;
  /** 何のデータか (1 文)。`npm run r2:classes` の一覧に出る。空は test が落とす */
  what: string;
  /** この prefix を書く workflow / script (grep で確かめたものだけ)。ローカル停止時の案内に使う */
  writers: readonly string[];
  /** 区分の根拠 (文書の節)。文書に無いものは「未記載 (安全側)」と書く */
  basis: string;
}

/** state/ の latest.json・index.json が作り直せる根拠 */
const STATE_PUBLISH_BASIS = ".claude/scripts/lib/state-publish.mjs 冒頭 (latest.json・index.json は日付 snapshot から作る)";
const DESIGN = "r2-storage-design.md";
const ARCH = "data-storage.md「データ分類」";
const UNLISTED = "文書に作り直せるとの記載なし (安全側で authoritative)";

function row(
  bucket: string,
  prefix: string,
  what: string,
  cls: R2DataClass,
  origin: R2WriteOrigin,
  writers: readonly string[],
  basis: string,
  pattern?: RegExp,
): R2KeyClassRule {
  return { bucket, prefix, what, class: cls, origin, writers, basis, ...(pattern ? { pattern } : {}) };
}

const P = R2_PUBLIC_BUCKET;
const V = R2_PRIVATE_BUCKET;

export const R2_KEY_CLASSES: readonly R2KeyClassRule[] = [
  // ── 観測値 (Observation)。R2 が唯一の正本 ──
  row(P, "app/stats/", "e-Stat など外部統計の都道府県・市区町村の観測値 (指標ごとの values.json・cities.json)。R2 が唯一の正本", "authoritative", "ci",
    ["data-refresh.yml", "sync-snapshots.yml (calculated-stats)", "ksj-aggregate-ingest.yml"],
    `${ARCH} Observation (真実源 R2) / ${DESIGN} 観測値ストア`),
  row(P, "app/commute-flow/", "通勤流動の観測値 (地域間の流れ)", "authoritative", "ci", ["commute-flow-ingest.yml"], UNLISTED),
  row(P, "app/city-flow/", "市区町村ごとの通勤と引っ越しの相手先 (上位10件と総数)。e-Stat の原表から ingest-city-flows.ts が決定的に作る", "regenerable", "ci", ["commute-flow-ingest.yml"],
    `${DESIGN} 市区町村の通勤・引っ越しの相手先`),
  row(P, "app/city-producers/", "市区町村ごとの農業・漁業の経営体の数と県内の順位。e-Stat の原表から ingest-city-producers.ts が決定的に作る", "regenerable", "ci", ["commute-flow-ingest.yml"],
    `${DESIGN} 市区町村の農業・漁業の経営体`),
  row(P, "app/city-access/", "市区町村ごとの、駅・高校・病院・新幹線・空港・県庁までの直線距離の平均と、区域の中に住む人口の割合。記事の data/evidence から build-city-access.ts が決定的に作る", "regenerable", "ci", ["commute-flow-ingest.yml"],
    `${DESIGN} 施設までの距離と土地の条件`),
  row(P, "app/japan/", "公式の全国の系列 (指標ごとの series.json)。e-Stat の全国の行か、県の観測値の足し上げ", "authoritative", "ci",
    ["data-refresh.yml (refresh-japan-series.ts)"], `${ARCH} Observation と同じく外部統計の値。${UNLISTED}`),

  // ── 配信 snapshot (Derived)。git と観測値から作り直せる ──
  row(P, "app/ranking/", "都道府県ランキングの配信 snapshot (指標ごとの item.json・values.json)。観測値から決定的に作る", "regenerable", "ci",
    ["sync-snapshots.yml", "data-refresh.yml"],
    `${DESIGN} URL→R2 キー対応表 (values.json は app/stats から決定的変換) / ${ARCH} Derived 集計済み ranking`),
  row(P, "app/ranking/", "ランキングページの AI 解説の本文 (考察・地域別の傾向・FAQ・県別解説)。AI 生成で作り直せない", "authoritative", "ci", ["publish-ai-content.yml"],
    `${DESIGN} の ai-content.json は AI 生成の本文。${UNLISTED}`,
    /^app\/ranking\/[^/]+\/ai-content\.json$/),
  row(P, "app/ranking-items/", "ランキング項目の旧キー配置の配信 snapshot (git の TS から生成)", "regenerable", "ci", ["sync-snapshots.yml", "data-refresh.yml"],
    `${DESIGN} 既存キーの移行状態 (git TS から生成)`),
  row(P, "app/municipalities/", "市区町村ランキングと、産業ごとに割合が高い市区町村 (industry-leaders.json) の配信 snapshot (市区町村の観測値から決定的に変換)", "regenerable", "ci", ["sync-snapshots.yml", "data-refresh.yml"],
    `${DESIGN} 市区町村ランキング (app/stats/<metric>/cities.json を決定的変換)`),
  row(P, "app/areas/", "県・市区町村のデータブック、市区町村の人口の見通しと産業の構成 (cities/<市区町村>/profile.json)、市区町村の財政の推移 (cities/local-finance-trend.json) 、県が全国 1〜3 位の指標 (<県>/top-ranks.json) の配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml", "data-refresh.yml", "deploy-workers.yml (generate-city-finance-trend.ts / generate-area-top-ranks.ts)"],
    `${DESIGN} 県・市区町村データブックと profile.json (generate-city-databooks.ts が生成)・財政の推移 (generate-city-finance-trend.ts が app/stats の照合済みの値から生成)`),
  row(P, "app/areas/", "都道府県×テーマのページの解説 (正本は git の台帳 areas.theme-commentary。デプロイ時に配信値で監査して通ったものだけ書く)", "regenerable", "ci", ["deploy-workers.yml (generate-area-theme-commentary.ts)"],
    `${ARCH} 正本は git の台帳 areas.theme-commentary で、そこから決定的に作り直せる`,
    /^app\/areas\/\d{5}\/themes\/[a-z0-9-]+\/commentary\.json$/),
  row(P, "app/areas/", "県のトップのページの解説 (正本は git の台帳 areas.theme-commentary の overview。デプロイ時に県のデータブックで監査して通ったものだけ書く)", "regenerable", "ci", ["deploy-workers.yml (generate-area-theme-commentary.ts)"],
    `${ARCH} 正本は git の台帳 areas.theme-commentary で、そこから決定的に作り直せる`,
    /^app\/areas\/\d{5}\/commentary\.json$/),
  row(P, "app/themes/", "テーマのトップ (全国) のページの解説 (正本は git の台帳 areas.theme-commentary の <テーマ>/00000。デプロイ時に公式の全国の系列で監査して通ったものだけ書く)", "regenerable", "ci", ["deploy-workers.yml (generate-area-theme-commentary.ts)"],
    `${ARCH} 正本は git の台帳 areas.theme-commentary で、そこから決定的に作り直せる`,
    /^app\/themes\/[a-z0-9-]+\/commentary\.json$/),
  row(P, "app/category/", "カテゴリ分類の配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml"], `${DESIGN} URL→R2 キー対応表`),
  row(P, "app/home/", "トップページの配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml"], `${DESIGN} URL→R2 キー対応表`),
  row(P, "app/survey/", "統計調査ハブ (家計調査など) の配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml", "kakei-axis-charts.yml"],
    `${DESIGN} URL→R2 キー対応表`),
  row(P, "app/page-components/", "テーマ・エリア・ランキングのチャート配置 (page_components) の配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml"], `${DESIGN} 保持の表 (snapshot)`),
  row(P, "app/correlation/", "指標間の相関の派生 snapshot", "regenerable", "ci", ["correlation-refresh.yml"], `${ARCH} Derived correlation`),
  row(P, "app/themes/", "テーマページの配信 snapshot (外部指標は原典の SHA を固定して生成)", "regenerable", "ci", ["external-metric-ingest.yml", "deploy-workers.yml (--manifest)"],
    `${DESIGN} URL→R2 キー対応表 (原典 SHA を固定して生成)`),
  row(P, "app/geo/", "Geo 分析の公開 bundle (最終集計・lineage・県別の途中 artifact)", "regenerable", "ci", ["infra-history-publish.yml", "geo-source-publish.yml", "geo-analysis-publish.yml"],
    `${DESIGN} Geo分析の最終集計と lineage (原典 SHA 照合で生成)`),
  row(P, "app/gis-cross/", "GIS 掛け合わせ (gis-cross) の配信 snapshot", "regenerable", "ci", ["sync-snapshots.yml"], `${DESIGN} URL→R2 キー対応表`),
  row(P, "app/station-passengers/", "駅別乗降客数と鉄道路線の配信 snapshot (git の apps/remotion/public/station-passengers/ から生成)", "regenerable", "ci", ["sync-snapshots.yml"],
    `入力は git (国土数値情報 S12・N02 の県別 JSON)。export-station-passengers-snapshot.ts が決定的に変換する`),
  row(P, "app/affiliate-ads/", "アフィリエイト広告の在庫の配信 snapshot (data/ から生成)", "regenerable", "ci", ["publish-affiliate-ads.yml"],
    `${ARCH} Authored/config (data/ から R2 snapshot)`),

  // ── ブログ。本文と data/*.json は公開後 R2 が正本、画像と索引は作り直せる ──
  row(P, "app/blog/", "ブログ記事の本文・記事ごとの data/*.json。公開後は R2 が正本", "authoritative", "ci", ["publish-blog.yml", "blog-auto-publish.yml"],
    `data-storage.md「公開した記事の正本は R2」/ ${DESIGN} stats47-private:blog-archive の節`),
  row(P, "app/blog/all.json", "ブログ記事の一覧索引 (all.json)。R2 の記事集合から再生成する", "regenerable", "ci",
    ["publish-blog.yml", "blog-auto-publish.yml", "regenerate-blog-svgs.yml"],
    "export-blog-snapshot.ts が R2 の記事集合から再生成する索引"),
  row(P, "app/blog/", "ブログ記事のサムネイルと OGP 画像 (生成画像)", "regenerable", "ci", ["publish-blog.yml", "blog-auto-publish.yml"],
    `${DESIGN} ブログ画像 bundle (generate-blog-thumbnails.ts)`,
    /^app\/blog\/[^/]+\/(thumbnail-(light|dark)\.webp|ogp\/.+)$/),
  row(P, "app/blog/", "ブログ記事の SVG 図 (data/*.json から再描画する生成画像)", "regenerable", "ci", ["regenerate-blog-svgs.yml"],
    `${DESIGN} 生成画像の差分反映契約 (blog SVG は data/*.json から再描画)`,
    /^app\/blog\/[^/]+\/data\/[^/]+\.svg$/),

  // ── キャッシュ・再取得できるもの ──
  row(P, "incremental-cache/", "Next.js の ISR キャッシュ (デプロイごとに作り直す)", "regenerable", "ci", ["deploy-workers.yml"], `${DESIGN} 削除ポリシー (ISR キャッシュ)`),
  row(P, "estat-api/", "e-Stat API の応答キャッシュ (再取得できる)", "regenerable", "ci", [], `${DESIGN}「e-Stat API キャッシュ」(再取得可能)`),
  row(P, "estat-catalog/", "e-Stat のメタデータ完全カタログ (統計表の一覧・要約・分類コード)。月次で再取得する", "regenerable", "ci", ["estat-catalog-monthly.yml"], `${DESIGN} ルート直下 (再取得可能なカタログ)`),
  row(P, "staging/image-cache/", "AI 背景画像の再課金を防ぐキャッシュ", "regenerable", "ci", [], `${DESIGN} 保持の表 (AI 背景の再課金防止 cache)`),
  row(P, "robots.txt", "検索エンジン向け robots.txt (原本は git)", "regenerable", "ci", ["publish-storage-robots.yml"], `${DESIGN} ルート直下 (原本は git)`),
  row(P, "sns/pref-silhouette/", "都道府県シルエット画像 (SNS 素材の部品。再生成できる)", "regenerable", "ci", ["sync-snapshots.yml", "generate-ogp-images.yml"],
    `${DESIGN} 生成画像の差分反映契約`),

  // ── CI が書く観測 state。git には週次集約だけ ──
  row(P, "state/", "CI が書く観測 state の日付 snapshot (PSI・page-quality・広告計測など)", "authoritative", "ci",
    ["fetch-metrics-weekly.yml", "cloudflare-usage-daily.yml", "search-growth-weekly.yml", "quality-suite-weekly.yml"],
    `${DESIGN} 削除ポリシー state/ (CI が書く観測 state の生 snapshot)`),
  // state-publish.mjs の規約の domain は latest.json が最新の日付 snapshot の写し、index.json が object 一覧。
  // 日付 snapshot から作り直せる。page-quality の latest.json は唯一の写しなのでここに入れない。
  row(P, "state/psi/", "PSI 計測の latest.json・index.json (日付 snapshot の写しと一覧)", "regenerable", "ci", ["fetch-metrics-weekly.yml"],
    STATE_PUBLISH_BASIS,
    /^state\/psi\/(latest|index)\.json$/),
  row(P, "state/cloudflare/snapshots/", "Cloudflare 日次 usage の latest.json・index.json (日付 snapshot の写しと一覧)", "regenerable", "ci", ["cloudflare-usage-daily.yml"],
    STATE_PUBLISH_BASIS,
    /^state\/cloudflare\/snapshots\/(latest|index)\.json$/),
  row(P, "state/gsc/url-inspection/", "URL Inspection 詳細 CSV の latest.json・index.json (日付 CSV の写しと一覧)", "regenerable", "ci", ["fetch-metrics-weekly.yml"],
    STATE_PUBLISH_BASIS,
    /^state\/gsc\/url-inspection\/(latest|index)\.json$/),
  row(P, "state/search-growth/", "検索成長の正規化済み観測 (observations.json と同じ中身の latest.json・index.json。normalize で再生成できる)", "regenerable", "ci", ["search-growth-weekly.yml"],
    `${STATE_PUBLISH_BASIS} + packages/ops/src/search-growth/normalize.mjs (週次に作り直す)`,
    /^state\/search-growth\/(latest|index|observations)\.json$/),
  row(P, "state/ads/ga4-affiliate/", "GA4 アフィリエイト計測の latest.json・index.json (日付 snapshot の写しと一覧)", "regenerable", "ci", ["affiliate-ga4-weekly.yml (停止 2026-12-03・アフィリエイト広告の停止に伴い workflow を削除。既存 object は残る)"],
    "affiliate-ga4-weekly.yml (停止 2026-12-03。latest.json は日付 snapshot の写し、index.json は一覧)",
    /^state\/ads\/ga4-affiliate\/(latest|index)\.json$/),

  // ── 原典ミラー・動画 (作り直せるとの記載なし) ──
  row(P, "gis/", "国土数値情報 (KSJ) など公開可能な GIS 原典 (版固定)", "authoritative", "ci", ["ksj-aggregate-ingest.yml"], `${DESIGN} ルート直下 gis/。${UNLISTED}`),
  row(P, "ges/", "Google Earth Studio の出力", "authoritative", "mac", [], `${DESIGN} ルート直下 ges/ (Google Earth Studio 出力)。${UNLISTED}`),
  row(P, "video/", "動画の master", "authoritative", "mac", [], `${DESIGN} 動画関連 (master 動画)。${UNLISTED}`),

  // ── Mac で作るもの ──
  row(P, "sns/", "SNS 投稿用の作業コピー (投稿した素材の正本は Drive と private sns-assets/)", "regenerable", "mac", ["push-exact-r2-assets.ts (prepare-buzz-map-batch.ts)"],
    `${DESIGN} 保持の表 sns/ (投稿した素材の正本は Drive と private sns-assets/。ここは投稿用の作業コピー)`),
  row(P, "note/", "note 記事の本文 (公開版)", "authoritative", "mac", [".claude/scripts/note/note-article.mjs"], `${DESIGN}「note 記事の本文」`),
  row(P, "media/note-backgrounds/", "note 記事の背景画像 (作り直せない入力)", "authoritative", "mac", ["push-exact-r2-assets.ts (ingest-note-background.mjs)"],
    `${DESIGN} ルート直下 (作り直せない入力)`),
  row(P, "media/kindle-cover-assets/", "目視承認済みの Kindle 表紙素材", "authoritative", "mac", [], `${DESIGN} ルート直下 (目視承認済み KDP 表紙)`),
  row(P, "archive/kindle-encrypted/", "KDP へ送った Kindle 書籍の暗号化アーカイブ", "authoritative", "mac", ["kindle-archive.ts"], `${DESIGN} 保持の表 (KDP 送信版)`),

  // ── private bucket ──
  row(V, "metrics/page-revenue/", "公開ページID別のGA4広告実績。週と掲載面集計のSHAで照合", "authoritative", "ci", ["fetch-metrics-weekly.yml"],
    "管理画面の週次比較用。個別収益を公開Gitに保存しない"),
  row(V, "open-data/raw/", "e-Stat 外の政府・自治体オープンデータの原本 (版と SHA を固定、上書き禁止)", "authoritative", "ci", ["open-data-source-archive.yml"],
    "e-Stat 外原本。版・SHAを固定し上書き禁止"),
  row(V, "open-data/normalized/", "オープンデータの正規化済み縦持ち表 (原本と recipe から再生成する)", "regenerable", "ci", ["open-data-source-archive.yml"],
    "固定原本と宣言的recipeから再生成する共通縦持ち表"),
  row(V, "estat-tables/", "e-Stat 統計表の全項目の写し (値の封筒と取得 manifest)。取り込みの入力にする", "authoritative", "mac", ["estat-table-snapshot.ts --push", "push-exact-r2-assets.ts"],
    "2026-11-14 オーナー決定: e-Stat表の全項目を行数上限まで軸分割して保全する値の封筒と取得manifest"),
  row(V, "note/", "note の有料記事の本文 (非公開版)", "authoritative", "mac", [".claude/scripts/note/note-article.mjs"], `${DESIGN}「note 記事の本文」(有料記事)`),
  row(V, "note-archive/", "note 記事の不変保存 (blob)", "authoritative", "mac", [".claude/scripts/note/note-article.mjs"], `${DESIGN}「note 記事の本文」(不変保存)`),
  row(V, "blog-archive/", "公開済みブログ記事の不変アーカイブ", "authoritative", "ci", ["publish-blog.yml", "blog-auto-publish.yml"],
    `${DESIGN} 保持の表 stats47-private:blog-archive`),
  row(V, "sns-assets/", "SNS 投稿画像の正本", "authoritative", "mac", [".claude/scripts/sns/archive-sns-assets.mjs"],
    `${DESIGN} 保持の表 sns/ (画像の正本は private sns-assets/)`),
  row(V, "media-workspace/", "メディア制作の作業領域 (ランキング見本など)", "authoritative", "mac", ["apps/admin/scripts/publish-ranking-samples.ts"], UNLISTED),
  row(V, "operations/authenticated-measurement/", "ログインが要る計測値の記録 (Mac が書く)", "authoritative", "mac", [".claude/scripts/measurement/vault.mjs"], UNLISTED),
];

export interface R2KeyClassification {
  bucket: string;
  key: string;
  class: R2DataClass;
  /** 未登録の key は null (どこから書くのが正規かを決められない) */
  origin: R2WriteOrigin | null;
  registered: boolean;
  rule: R2KeyClassRule | null;
}

function ruleMatches(rule: R2KeyClassRule, bucket: string, key: string): boolean {
  if (rule.bucket !== bucket) return false;
  const inPrefix = rule.prefix.endsWith("/") ? key.startsWith(rule.prefix) : key === rule.prefix;
  return inPrefix && (!rule.pattern || rule.pattern.test(key));
}

/** 長い prefix ほど、同じ長さなら pattern 付きの行ほど優先する */
function specificity(rule: R2KeyClassRule): number {
  return rule.prefix.length * 2 + (rule.pattern ? 1 : 0);
}

/** bucket と key から区分を引く。表に無ければ authoritative (安全側)・origin null を返す */
export function classifyR2Key(bucket: string, key: string): R2KeyClassification {
  let best: R2KeyClassRule | null = null;
  for (const rule of R2_KEY_CLASSES) {
    if (!ruleMatches(rule, bucket, key)) continue;
    if (!best || specificity(rule) > specificity(best)) best = rule;
  }
  if (!best) return { bucket, key, class: "authoritative", origin: null, registered: false, rule: null };
  return { bucket, key, class: best.class, origin: best.origin, registered: true, rule: best };
}
