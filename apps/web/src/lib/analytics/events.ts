/**
 * GA4 カスタムイベントトラッキング
 */

import { currentPageContext } from './page-context';

// window.gtag の型 (declare global) を読む。読まないと、このファイルだけを取り込む型検査 (OGP 画像の生成スクリプトの
// tsconfig.ogp.json が部品の barrel 経由で読む) で gtag が未定義になる (2026-10-30 PR #1200 の Contract Tests)
import type {} from './types';

function sendEvent(name: string, params: Record<string, unknown>): void {
  if (typeof window === 'undefined' || !window.gtag) return;
  window.gtag('event', name, params);
}

// ─── Geo 地域分析 ──────────────────────────────────────────

export interface GeoAnalysisEventParams {
  analysisId: string;
  analysisSlug: string;
  geography: 'prefecture' | 'municipality' | 'mesh';
  dataVersion: string;
}

function geoAnalysisPayload(
  params: GeoAnalysisEventParams
): Record<string, unknown> {
  return {
    analysis_id: params.analysisId,
    analysis_slug: params.analysisSlug,
    geography: params.geography,
    data_version: params.dataVersion,
  };
}

/** 地域分析ページを表示した。ページ mount につき1回、呼び出し側で送る。 */
export function trackGeoAnalysisView(params: GeoAnalysisEventParams): void {
  sendEvent('geo_analysis_view', geoAnalysisPayload(params));
}

/** 地図上で都道府県を選択または解除した。 */
export function trackGeoMapInteraction(
  params: GeoAnalysisEventParams & {
    interactionType:
      | 'select-prefecture'
      | 'clear-prefecture'
      | 'stage-population'
      | 'stage-overlap'
      | 'stage-audit'
      | 'stage-facilities';
    areaCode?: string;
  }
): void {
  sendEvent('geo_map_interaction', {
    ...geoAnalysisPayload(params),
    interaction_type: params.interactionType,
    ...(params.areaCode ? { area_code: params.areaCode } : {}),
  });
}

/** 地域セレクトで都道府県を選んだ。検索語そのものは送らない。 */
export function trackGeoRegionSelect(
  params: GeoAnalysisEventParams & { areaCode: string }
): void {
  sendEvent('geo_region_select', {
    ...geoAnalysisPayload(params),
    area_code: params.areaCode,
  });
}

/** 閲覧・取得を区別。表示範囲の座標や入力した住所は送らない。 */
export function trackGeoSource(action: 'view' | 'download', dataId: string, version: string, example: boolean): void {
  sendEvent(action === 'view' ? 'geo_source_view' : 'file_download', {
    data_id: dataId, data_version: version, map_example: example ? 'hachioji' : 'viewport',
    ...(action === 'download' ? { file_extension: 'kml', file_name: dataId + '-' + version + '.kml' } : {}),
  });
}

// ─── ファイルダウンロード ───────────────────────────────────

/**
 * CSV ダウンロードイベントを GA4 に送信する。
 */
export function trackCsvDownload(params: {
  rankingKey: string;
  yearCode: string;
  /** 既定 csv。地図用は kml / geojson (2026-10-17 追加) */
  fileExtension?: 'csv' | 'kml' | 'geojson';
}): void {
  const ext = params.fileExtension ?? 'csv';
  sendEvent('file_download', {
    file_name: `${params.rankingKey}-${params.yearCode}.${ext}`,
    file_extension: ext,
    ranking_key: params.rankingKey,
    year_code: params.yearCode,
  });
}

export const CSV_DOWNLOAD_PURPOSES = ['work', 'study', 'media', 'personal', 'other'] as const;
export type CsvDownloadPurpose = (typeof CSV_DOWNLOAD_PURPOSES)[number];

/**
 * CSV ダウンロード後の任意アンケート (用途 1 問) の回答を GA4 に送信する。
 * 個人情報は送らない。行政実務の利用者を見つける入口 (CSV-DL-INTENT-SURVEY-01)。
 */
export function trackCsvDownloadPurpose(params: {
  rankingKey: string;
  purpose: CsvDownloadPurpose;
}): void {
  sendEvent('csv_download_purpose', {
    ranking_key: params.rankingKey,
    download_purpose: params.purpose,
  });
}

/** 利用者の用途 (CSV 後アンケートの回答) をユーザー単位で保存する。以後の全イベントを用途別に分けられる。 */
export function setDeclaredPurpose(purpose: CsvDownloadPurpose): void {
  if (typeof window === 'undefined' || !window.gtag) return;
  window.gtag('set', 'user_properties', { declared_purpose: purpose });
}

/** お問い合わせフォームへの遷移 (key event)。行政資料レーンの聞き取り相手を見つける入口。 */
export function trackContactClick(params: { source: string }): void {
  sendEvent('contact_click', { link_position: params.source, ...currentPageContext() });
}

// ─── 画面内の操作 (固定語彙) ─────────────────────────────────

export const UI_ACTIONS = [
  'tab_switch',
  'year_change',
  'basis_change',
  'area_type_change',
  // 地図の見方 (連続 / 分布) の切り替え (2026-11-06 値追加。登録済み dimension の値追加のみ)
  'color_view_change',
  'region_select',
  'expand',
  'filter',
  // ランキングの地図・表で県を押して詳細パネルを開く (2026-10-28 値追加。登録済み dimension の値追加)
  'detail_open',
  // 表のページ送りのボタン (2026-12-26 値追加。登録済み dimension の値追加)
  'page_change',
] as const;
export type UiAction = (typeof UI_ACTIONS)[number];

export const UI_TARGETS = [
  'map',
  'table',
  'chart',
  'metric',
  'faq',
  'ai_insight',
  'search',
  // 詳細パネルの中の前後送り (2026-10-28 値追加。登録済み dimension の値追加)
  'detail_sheet',
  // 見ていた県のボタンから詳細を開く (2026-12-26 値追加。登録済み dimension の値追加)
  'remembered',
] as const;
export type UiTarget = (typeof UI_TARGETS)[number];

/**
 * 画面内の操作 (タブ・年度・基準・地域選択・開閉・絞り込み) を固定語彙で送る。
 * 値の語彙を増やすときは UI_ACTIONS / UI_TARGETS と台帳を同時に更新する (自由入力を送らない)。
 */
export function trackUiInteraction(params: {
  action: UiAction;
  target: UiTarget;
  areaCode?: string;
}): void {
  sendEvent('ui_interaction', {
    ui_action: params.action,
    ui_target: params.target,
    ...(params.areaCode ? { area_code: params.areaCode } : {}),
    ...currentPageContext(),
  });
}

export const READ_PROGRESS_STEPS = [25, 50, 75, 100] as const;
export type ReadProgressStep = (typeof READ_PROGRESS_STEPS)[number];

/** 本文をどこまで読んだか (1 ページにつき各段階 1 回)。 */
export function trackReadProgress(progress: ReadProgressStep): void {
  sendEvent('read_progress', { progress, ...currentPageContext() });
}

/** 検索結果のクリック。result_position は 1 始まりの表示順位。 */
export function trackSearchResultClick(params: { resultType: string; resultPosition: number }): void {
  sendEvent('search_result_click', {
    result_type: params.resultType,
    result_position: params.resultPosition,
  });
}

// ─── アフィリエイト ─────────────────────────────────────────

/**
 * アフィリエイトリンクのクリックイベントを GA4 に送信する。
 * experimentId / variantId / creativeSize は A/B テスト (AFF-05) 用の任意属性。
 *
 * `affiliate_vertical` は広告意図軸 (10 vertical) の canonical dimension。
 * `affiliate_category` は後方互換のため残す (旧 8 軸時代からの時系列連続性)。
 * 値は原則同一 (category prop に vertical 値が流れる) だが、GA4 では別 dimension として登録する。
 */
export function trackAffiliateClick(params: {
  category: string;
  label: string;
  position: string;
  /** 広告意図軸 (10 vertical)。未指定なら category を流用 (後方互換) */
  vertical?: string;
  /** 広告 1 件単位の識別子 (AffiliateAd.id)。案件別 CTR 計測用 (GA4 custom dimension ad_id) */
  adId?: string;
  experimentId?: string;
  variantId?: string;
  creativeSize?: string;
}): void {
  sendEvent('affiliate_click', {
    event_category: 'affiliate',
    event_label: params.label,
    affiliate_category: params.category,
    affiliate_vertical: params.vertical ?? params.category,
    link_position: params.position,
    // 任意属性は値があるときだけ送る (未設定実験は従来どおりの payload)
    ...(params.adId ? { ad_id: params.adId } : {}),
    ...(params.experimentId ? { experiment_id: params.experimentId } : {}),
    ...(params.variantId ? { variant_id: params.variantId } : {}),
    ...(params.creativeSize ? { creative_size: params.creativeSize } : {}),
  });
}

// ─── CTA (ファネル導線) ─────────────────────────────────────

/**
 * サイト内 CTA (ファネル導線) のクリックイベント。
 * 例: 統計ランキング → 公務員AI 買い切りガイド。
 *
 * アフィリエイトではない自社導線なので `affiliate_click` とは別イベントに分ける。
 * `cta_id` / `link_position` を custom dimension に登録すれば枠別 CTR を追える。
 *
 * buzz-map 集客ゲート (§7.3): `contentId` (=ideaId) / `targetType` / `targetKey` を追加すると
 * SNS campaign → landing → CTA を content_id 別に紐付けられる (custom dimension 登録が前提)。
 * いずれも optional で既存呼び出しの挙動は不変。
 */
export function trackCtaClick(params: {
  ctaId: string;
  label: string;
  position: string;
  rankingKey?: string;
  /** buzz-map ideaId 等・SNS campaign と landing CTA を紐付ける (§7.3 content_id) */
  contentId?: string;
  /** 遷移先種別 ranking | theme | area | blog (§7.3 target_type) */
  targetType?: 'ranking' | 'theme' | 'area' | 'blog';
  /** 遷移先の key / slug (§7.3 target_key) */
  targetKey?: string;
}): void {
  sendEvent('cta_click', {
    event_category: 'cta',
    event_label: params.label,
    cta_id: params.ctaId,
    link_position: params.position,
    ...(params.rankingKey ? { ranking_key: params.rankingKey } : {}),
    ...(params.contentId ? { content_id: params.contentId } : {}),
    ...(params.targetType ? { target_type: params.targetType } : {}),
    ...(params.targetKey ? { target_key: params.targetKey } : {}),
  });
}

// ─── 商品への送客 (表示 → 販売先クリック → 販売台帳の注文) ─────────────

/**
 * 販売先。商品の外部 URL のホストから決める (`productReferralOf`)。
 * ココナラは 2026-10-19 に撤退し、2026-11-08 に語彙から外した (サイト・記事にココナラへの案内は残っていない)。
 */
export type ProductDestination = 'amazon' | 'note';

export interface ProductReferralParams {
  destination: ProductDestination;
  /** 販売先での商品 ID。Amazon は ASIN、note は記事・マガジンのキー */
  productId: string;
  /** 案内の置き場所。登録済み `link_position` に入れる (例 `blog_product` / `ranking_product` / `ranking-footer`) */
  placement: string;
  /** 商品詳細内の購入案内の位置。流入元の link_position と分けて記録する。 */
  ctaId?: string;
}

/**
 * 販売先の URL から、販売先と販売先での商品 ID を取り出す。
 * 販売台帳 (KDP は ASIN を書籍 ID に引き当てる) と GA4 のクリックを同じ ID で突き合わせるため、
 * サイト内の商品 ID ではなく販売先の ID を送る。形が合わない URL は null (推測した ID を送らない)。
 */
export function productReferralOf(externalUrl: string): Pick<ProductReferralParams, 'destination' | 'productId'> | null {
  let url: URL;
  try {
    url = new URL(externalUrl);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'amazon.co.jp') {
    const asin = url.pathname.match(/\/dp\/([A-Z0-9]{10})(?:\/|$)/)?.[1];
    return asin ? { destination: 'amazon', productId: asin } : null;
  }
  if (host === 'note.com') {
    const key = url.pathname.match(/^\/[^/]+\/[nm]\/([a-z0-9]+)\/?$/i)?.[1];
    return key ? { destination: 'note', productId: key } : null;
  }
  return null;
}

function productReferralPayload(params: ProductReferralParams): Record<string, unknown> {
  return {
    product_destination: params.destination,
    product_id: params.productId,
    link_position: params.placement,
    ...(params.ctaId ? { cta_id: params.ctaId } : {}),
  };
}

/**
 * 商品案内の表示 (50% 以上 × 1 秒連続、部品のマウントにつき 1 回。条件は createImpressionWatcher)。
 * 置き場所ごとの「表示 → 販売先クリック」の分母。
 */
export function trackProductImpression(params: ProductReferralParams): void {
  sendEvent('product_impression', productReferralPayload(params));
}

/**
 * 販売先 (Amazon / note) へ出ていくクリック。GA4 のキーイベントにする。
 * サイト内の商品詳細への移動は数えない (それは `nav_click`)。商品詳細から出ていくときは、
 * 詳細へ来る前の案内の置き場所を `link_position` に入れる (`TrackedProductOutboundLink`)。
 */
export function trackProductClick(params: ProductReferralParams): void {
  sendEvent('product_click', productReferralPayload(params));
}

// ─── ホーム注目ランキング ──────────────────────────────────────

/**
 * ホーム「注目のランキング」カードの共通 payload。
 * `link_position=home_featured` は両イベント固定 (GSC/GA4 で他導線と区別する)。
 * 現行実装は `card_variant=geographic` / `experiment_variant=editorial` 固定。
 * `slot` は 1 始まりの表示位置。custom dimension の登録状況は
 * `.claude/rules/analytics-event-standards.md` を正典とする。
 */
export interface HomeFeaturedEventParams {
  rankingKey: string;
  cardVariant: string;
  slot: number;
  experimentId: string;
  experimentVariant: string;
}

function homeFeaturedPayload(
  params: HomeFeaturedEventParams
): Record<string, unknown> {
  return {
    ranking_key: params.rankingKey,
    card_variant: params.cardVariant,
    slot: params.slot,
    experiment_id: params.experimentId,
    experiment_variant: params.experimentVariant,
    link_position: 'home_featured',
  };
}

/**
 * ホーム注目ランキングカードの impression (50% 以上 × 1 秒 × card mount につき 1 回)。
 * 発火条件の機械実装は features/ranking の impression watcher が担う。
 */
export function trackHomeFeaturedImpression(
  params: HomeFeaturedEventParams
): void {
  sendEvent('home_featured_impression', homeFeaturedPayload(params));
}

/**
 * ホーム注目ランキングカードのクリック (カード全体リンクへの遷移)。
 */
export function trackHomeFeaturedClick(params: HomeFeaturedEventParams): void {
  sendEvent('home_featured_click', homeFeaturedPayload(params));
}

// ─── ナビゲーション (ヘッダー IA・P0-1 効果判定) ──────────────

/**
 * ナビ項目クリック（サイト全体のサイドバー / 都道府県一覧の選択導線）。
 * P0-1 (ヘッダーに「都道府県」追加) や `/areas` の検索・一覧・地図が使われているかを判定する。
 * `nav_label` (項目名) / `nav_href` (遷移先) / `nav_surface` を custom dimension に登録すれば
 * 項目別・導線別の利用度を追える。
 *
 * `nav_surface` の値:
 * - `sidebar` / `sidebar-mobile`: サイト全体のナビ (AppSidebar)。PC の常設サイドバーが `sidebar`、
 *   lg (1024px) 未満で Sheet として開いたものが `sidebar-mobile`。2026-10-27 のサイドバー型への切替で
 *   旧 `desktop-header` / `mobile-drawer` を置き換えた (切替日を境に旧値は 0 件になる)
 * - `areas_search` / `areas_list` / `areas_map`: /areas の県選択導線（検索 / 一覧 / 地図）
 * - `home_category` / `home_use_case` / `home_area_map` / `home_area_list` / `home_blog`:
 *   home ポータルの発見セクション（カテゴリ / 知りたいこと / 都道府県 / ブログ）
 * - `category_area_map` / `category_area_list`: category ページの都道府県選択導線
 * - `category_blog`: category ページのカテゴリ関連記事
 * - `ranking_survey` / `category_survey` / `theme_survey` / `blog_survey`:
 *   各コンテンツ面から、そのデータを生成した調査ハブへの導線
 * - `survey_ranking` / `survey_theme` / `survey_blog` / `survey_category`:
 *   調査ハブから、その調査を使う各コンテンツ面への逆方向導線
 * - `blog_source` / `ranking_source` / `municipality_source` / `geo_source`:
 *   ページ末尾「データ出典」(`DataSourceList`) から調査ハブ・統計表・データセットへの導線。
 *   右レールの調査カード (`*_survey`) と混ぜないため別の値にする (2026-09-25 値追加)
 * - `blog_ranking_card`: ブログ本文の図の直下にあるランキングカード (地図 + 上位3県)。
 *   `nav_label` は rankingKey (2026-09-25 値追加)
 * - `theme_evidence`: 白書・統計の論点からランキング・関連テーマ・記事へ進む導線。
 *   `nav_label` は `<topic-key>:<target-type>:<target-key>`。
 * - `theme_ranking` / `theme_blog`: テーマページの指標一覧・比較表・詳細チャートから
 *   ランキング詳細への導線 (`theme_ranking`)、関連記事一覧からブログ記事への導線
 *   (`theme_blog`)。テーマ拡充後の回遊効果測定 (THEME-INTERNALNAV-01) のため
 *   2026-09-15 に追加。THEME-EXPANSION-EFFECT-01 のd7観測 (2026-09-18) 前に計装漏れを埋める。
 * - `theme_kpi_switcher`: テーマページの指標カードのタイル（`MetricSwitcherPanel`）。
 *   `nav_label` に rankingKey が入るので、どの指標が見られているかを追える。
 *   ★2026-08-06 の複数チェック化以降、送るのは**チェック ON のときだけ**。
 *   OFF は「見るのをやめた」だけで関心の表明ではないため、送ると ON/OFF が
 *   相殺されて「どの指標が見られたか」が読めなくなる
 * - `category_sidebar`: category ページ左のカテゴリナビ（home と同じリストの別配置）
 * - `area_sidebar`: 都道府県ページ右のカテゴリナビ（home と同じリストの別配置）
 * - `product_catalog`: 商品一覧から商品詳細への導線
 * - `blog_product`: ブログ本文末の商品詳細への文脈一致導線
 * - `ranking_product`: ランキング右レール「関連記事」から、その記事を収録した Kindle 本の商品詳細への導線
 *   (2026-10-07 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
 * - `blog_sidebar` / `blog_discovery_mobile`: ブログ一覧の右レール / モバイル上部の探索導線
 *
 * いずれも既存 GA4 custom dimension `nav_surface` の値追加であり、新しい dimension は増やさない
 * (`.claude/rules/analytics-event-standards.md` §2)。
 */
export type NavSurface =
  | 'sidebar'
  | 'sidebar-mobile'
  | 'areas_search'
  | 'areas_list'
  | 'areas_map'
  | 'home_category'
  | 'home_use_case'
  | 'home_area_map'
  | 'home_area_list'
  | 'home_blog'
  | 'category_blog'
  | 'category_area_map'
  | 'category_area_list'
  | 'theme_section'
  | 'theme_region'
  | 'theme_switcher'
  | 'theme_kpi_switcher'
  | 'theme_evidence'
  | 'theme_ranking'
  | 'theme_blog'
  | 'category_sidebar'
  | 'area_sidebar'
  | 'product_catalog'
  | 'blog_product'
  | 'ranking_product'
  | 'theme_product'
  | 'product_theme'
  | 'blog_sidebar'
  | 'blog_discovery_mobile'
  | 'ranking_survey'
  | 'ranking_blog'
  | 'area_blog'
  | 'geo_related'
  // ランキングの右レール「この指標を使うテーマ」(2026-10-07 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'ranking_theme'
  // ランキングの右レール「この指標の地域分析」(2026-10-08 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'ranking_geo'
  | 'category_survey'
  | 'theme_survey'
  | 'blog_survey'
  | 'survey_ranking'
  | 'survey_theme'
  // タグのページの「ほかのタグ」(2026-12-12 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'tag_related'
  | 'survey_blog'
  | 'survey_category'
  // 市区町村ランキングの県内地図 (自治体クリック→市区町村ページ) / テーマ一覧カード
  // (2026-09-01 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'municipalities_map'
  | 'municipalities_theme'
  // レール UI 契約統一 (2026-09-17 値追加。登録済み dimension の値追加なので GA4 側の作業は不要):
  // /ranking の左レールのカテゴリ導線 (従来は home_category に混入していた) / /geo の右レール
  | 'ranking_category'
  | 'geo_sidebar'
  // ページ末尾「データ出典」(2026-09-25 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'blog_source'
  | 'ranking_source'
  | 'municipality_source'
  | 'geo_source'
  // ブログ本文の図の直下にあるランキングカード (`<source-link>`・地図 + 上位3県)。
  // nav_label は rankingKey (2026-09-25 値追加。登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'blog_ranking_card'
  // 共通のクリック監視 (NavClickTracker) が拾うもの (2026-09-26 値追加。登録済み dimension の値追加):
  // ブログの目次 / 導線名の付いていないサイト内リンク
  | 'blog_toc'
  // 右レールで追従する目次 (2026-11-23 値追加。本文の上の目次 blog_toc と分けて数える。登録済み dimension の値追加)
  | 'blog_toc_rail'
  | 'unlabeled'
  // 全ページ共通の領域 (2026-09-26 値追加・NAV-CLICK-COVERAGE-01 P2。登録済み dimension の値追加)
  | 'footer'
  // 上端のヘッダー (ロゴ・狭い幅の検索への入口。2026-10-28 値追加。登録済み dimension の値追加)
  | 'header'
  | 'breadcrumb'
  | 'tag'
  | 'blog_body'
  // 県・市区町村の「特徴」一覧 (AreaHighlightList。2026-09-27 値追加・AREA-HIGHLIGHTS-SSOT-01。登録済み dimension の値追加)
  | 'area_highlights'
  // 導線名の無かった上位の部品 (2026-10-19 値追加・NAV-CLICK-COVERAGE-01。登録済み dimension の値追加):
  // ランキングの順位表の県名 / 相関が高い指標 / 同カテゴリの関連ランキング / 県データブックの指標 /
  // カテゴリのランキング一覧 / Geo の出典データ一覧
  | 'ranking_table'
  | 'ranking_correlation'
  | 'ranking_related'
  | 'area_databook'
  // 県のページと子ページ (全国1位・特産品と食・データブック) の行き来 (2026-12-29 値追加・AREA-PAGE-SPLIT-01。登録済み dimension の値追加)
  | 'area_pages'
  | 'category_ranking_list'
  | 'geo_source_list'
  // 市区町村の回遊 (2026-10-21 値追加・MUNI-PAGE-QUALITY-01。登録済み dimension の値追加):
  // 市区町村ページ・市区町村ランキングの関連コンテンツ / 都道府県ランキングから同じ指標の市区町村ランキングへ
  | 'municipality_related'
  | 'ranking_municipality'
  // 「県名×市区町村ランキング」への導線 (全国版・県別ページ同士・県ページ。2026-10-28 値追加・MUNI-PREF-RANKING-ROUTE-01。
  // 登録済み dimension の値追加なので GA4 側の作業は不要)
  | 'municipality_prefecture'
  // ランキングの地図・表から開く県の詳細パネルの中のリンク (2026-10-28 値追加・Flowly の試行。登録済み dimension の値追加)
  | 'ranking_detail_sheet'
  // Geo への導線 (2026-11-14 値追加・NAV-CLICK-COVERAGE-01。登録済み dimension の値追加なので GA4 側の作業は不要):
  // 分析ページへの入口 (/geo のカード・関連する地域分析・方法や使用データの一覧・県別比較のカード) /
  // 県別の表 (県の地図・検算データへ) / 検算・途中データ・方法への導線 /
  // 単体 GIS への入口 (レイヤーのカード・原典データのカード・入力データを単体で見る) /
  // 地図の表示の切り替え (/geo/map の範囲・背景・重ねるもの、交通網の変遷の範囲)
  | 'geo_analysis_list'
  | 'geo_pref_table'
  | 'geo_evidence'
  | 'geo_layer_list'
  | 'geo_map_control'
  // 本番の合成クリックで unlabeled と確かめた部品 (2026-11-23 値追加・NAV-CLICK-COVERAGE-01。登録済み dimension の値追加):
  // 県・市区町村ページの「◯◯県の市区町村」一覧 /
  // 地域単位の切り替え (都道府県・市区町村・日本) / カテゴリの注目ランキングのカルーセル
  | 'area_cities'
  | 'scope_nav'
  | 'category_featured'
  // 合成クリックで残った unlabeled (2026-11-24 値追加・NAV-CLICK-COVERAGE-01 ①。登録済み dimension の値追加なので GA4 側の作業は不要):
  // 運営者のプロフィールのカード (運営者について。体験記のリンクは 2026-12-02 に外した) / カードの見出し行の操作 (「すべて見る」など。
  // 外側に導線名が無いときだけ共通のクリック監視が当てる)
  | 'operator_profile'
  | 'card_action'
  // 市区町村ページの「人口が近い県内の市区町村」の表 (2026-12-09 値追加・MUNI-CITY-PAGE-SNIPPET-01 ③。登録済み dimension の値追加)
  | 'city_neighbors';

/**
 * 共通のクリック監視 (NavClickTracker) に導線名を渡す属性。リンクかその外側の要素に展開する。
 * 値を `NavSurface` で縛るので、`data-nav-surface="..."` の直書きと違って打ち間違いが型エラーになる。
 */
export function navSurfaceProps(surface: NavSurface): { 'data-nav-surface': NavSurface } {
  return { 'data-nav-surface': surface };
}

/** 直近に部品側で送った nav_click。共通のクリック監視が同じクリックを二重に送らないための記録 */
let lastManualNavClick: { href: string; at: number } | null = null;

/**
 * 同じクリックで部品側がすでに nav_click を送ったか。共通の監視は送信を 1 tick 遅らせてからこれで確かめる
 * (部品の onClick は同じクリックの処理中に同期で走るので、1 tick 後には記録が残っている)。
 */
export function wasNavClickSentSince(href: string, since: number): boolean {
  return lastManualNavClick !== null && lastManualNavClick.at >= since && lastManualNavClick.href === href;
}

export function trackNavClick(params: {
  label: string;
  href: string;
  surface: NavSurface;
}): void {
  lastManualNavClick = { href: params.href, at: performance.now() };
  sendEvent('nav_click', {
    event_category: 'navigation',
    event_label: params.label,
    nav_label: params.label,
    nav_href: params.href,
    nav_surface: params.surface,
  });
}

/**
 * 共通のクリック監視 (NavClickTracker) が送る nav_click。部品側の送信記録 (二重送信の判定) は更新しない。
 * 値の意味は trackNavClick と同じ。
 */
export function trackAutoNavClick(params: { label: string; href: string; surface: string; cardVariant?: string }): void {
  sendEvent('nav_click', {
    event_category: 'navigation',
    event_label: params.label,
    nav_label: params.label,
    nav_href: params.href,
    nav_surface: params.surface,
    ...(params.cardVariant ? { card_variant: params.cardVariant } : {}),
  });
}

/** 表示・クリックで同じ記事 ID / 導線 / 表示形式を使う。50%・1 秒の判定は共通 watcher が行う。 */
export function trackNavImpression(params: { label: string; href: string; surface: string; cardVariant?: string }): void {
  sendEvent('nav_impression', {
    event_category: 'navigation',
    nav_label: params.label,
    nav_href: params.href,
    nav_surface: params.surface,
    ...(params.cardVariant ? { card_variant: params.cardVariant } : {}),
  });
}

// ─── 右レール (回遊・P0-2 効果判定) ───────────────────────────

/**
 * ランキング詳細などの右レール内リンククリック。
 * P0-2 (レール先頭を関連ランキングに繰り上げ) の回遊ベネフィットを判定するために計装する。
 * `rail_widget` でウィジェット種別 (related-rankings | related-articles | survey | promo) を、
 * `rail_slot` で先頭からの表示順 (1 始まり) を送り、「先頭=関連」がクリックを得ているか追う。
 */
export function trackRailClick(params: {
  widget: 'related-rankings' | 'related-articles' | 'survey' | 'promo';
  href: string;
  slot: number;
  rankingKey?: string;
}): void {
  sendEvent('rail_click', {
    event_category: 'rail',
    event_label: params.widget,
    rail_widget: params.widget,
    rail_href: params.href,
    rail_slot: params.slot,
    ...(params.rankingKey ? { ranking_key: params.rankingKey } : {}),
  });
}

// ─── ランキングページ ───────────────────────────────────────

/**
 * ランキングページ閲覧イベント。
 * どのランキングが人気か把握するためのカスタムディメンション付きイベント。
 */
export function trackRankingView(params: {
  rankingKey: string;
  title: string;
  categoryKey?: string;
  areaType?: string;
  yearCode?: string;
}): void {
  sendEvent('ranking_view', {
    ranking_key: params.rankingKey,
    ranking_title: params.title,
    category_key: params.categoryKey,
    area_type: params.areaType,
    year_code: params.yearCode,
  });
}

/**
 * 年度切替イベント。
 */
export function trackYearChange(params: {
  rankingKey: string;
  fromYear: string;
  toYear: string;
}): void {
  sendEvent('year_change', {
    ranking_key: params.rankingKey,
    from_year: params.fromYear,
    to_year: params.toYear,
  });
}

/**
 * エリアタイプ切替イベント（都道府県 ↔ 市区町村）。
 */
export function trackAreaTypeChange(params: {
  rankingKey: string;
  areaType: string;
}): void {
  sendEvent('area_type_change', {
    ranking_key: params.rankingKey,
    area_type: params.areaType,
  });
}

// ─── 検索 ───────────────────────────────────────────────────

/**
 * サイト内検索イベント（GA4 推奨イベント名 `search`）。
 */
export function trackSearch(params: {
  searchTerm: string;
  resultsCount?: number;
}): void {
  sendEvent('search', {
    search_term: params.searchTerm,
    results_count: params.resultsCount,
  });
}

/** 検索結果が 0 件のページを開いた (上部の検索欄・検索ページ・直リンクのどこから来ても 1 検索語につき 1 回)。 */
export function trackSearchNoResults(params: { searchTerm: string }): void {
  sendEvent('search_no_results', { search_term: params.searchTerm });
}

// ─── シェア ──────────────────────────────────────────────────

/**
 * シェアボタンクリックイベント（GA4 推奨イベント名 `share`）。
 */
export function trackShare(params: {
  method: string;
  contentType?: string;
  itemId?: string;
}): void {
  sendEvent('share', {
    method: params.method,
    content_type: params.contentType,
    item_id: params.itemId,
  });
}

// ─── エラー ──────────────────────────────────────────────────

/**
 * 404 エラーイベント。壊れたリンクの検出に使用。
 */
export function trackNotFound(): void {
  if (typeof window === 'undefined') return;
  sendEvent('page_not_found', {
    page_path: window.location.pathname,
    page_referrer: document.referrer,
  });
}
