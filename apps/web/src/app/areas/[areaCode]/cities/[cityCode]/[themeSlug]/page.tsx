import { notFound, permanentRedirect } from 'next/navigation';

import { ChartLegend, StatTile, StatTileGrid } from '@stats47/components';
import { hrefFor } from '@stats47/data-configs/content/href';
import {
  MUNICIPALITY_THEME_CATALOGS,
  forMunicipalityTheme,
  municipalityMetricGroupsForPrefectureTheme,
  municipalityMetricKeysForPrefectureTheme,
  scopeHrefsForPrefectureTheme,
} from '@stats47/data-configs/geo-scope';
import { MUNICIPALITY_THEME_FOR_PREFECTURE_THEME } from '@stats47/data-configs/geo-scope/scope-theme-map';
import { formatUnitForDisplay } from '@stats47/data-configs/unit';
import { CITY_FINANCE_TREND_METRIC_KEYS, buildMunicipalityPrefectureRanking, municipalityRankingDisplayTitle, type CityFinanceTrendMetricKey } from '@stats47/ranking';

import Link from '@/components/atoms/SiteLink';
import { PageHeader, PageShell, PanelGrid } from '@/components/layout';
import { SectionHeader } from '@/components/section';

import { getCityRouteContext } from '@/features/area-profile';
import { CITY_FINANCE_NATIONAL_LABEL, CityFinanceExercise, CityFinanceTrendChart, cityFinanceTrendView, cityFinanceTypeLabel } from '@/features/municipalities';
import { getSpecialWardCodes, readCityFinanceTrend, readMunicipalityRanking } from '@/features/municipalities/server';
import { ThemeRegionNav } from '@/features/theme-dashboard';
import { ALL_THEMES, isAreaTheme, prefectureCityOptions, MUNICIPALITY_SWITCHER_THEMES } from '@/features/theme-dashboard/region.server';

import { municipalityMetricHref } from '@/lib/municipality-scope-href';
import { UrlPolicy } from '@/lib/url-policy';

import { isCityThemeIndexable } from '@/config/city-theme-index-stage';
import { AREA_CATEGORY_TO_THEME } from '@/config/legacy-theme-redirects';

import type { Metadata } from 'next';

interface PageProps {
  params: Promise<{ areaCode: string; cityCode: string; themeSlug: string }>;
}

/**
 * 1 つの市区町村×テーマのページ (2026-10-31 オーナー決定 IA-REGION-THEME-01 の 3 段目)。
 *
 * 都道府県のテーマに対応する市区町村テーマ (`MUNICIPALITY_THEME_FOR_PREFECTURE_THEME`) の指標ごとに、この市区町村の値と、
 * 県内・全国の順位を数値タイルで並べる。約 45,900 ページになるので、検索とサイトマップには
 * 人口の多い市から段階的に出す (範囲は `config/city-theme-index-stage.ts`。オーナー決定)。旧 市区町村×分野の URL は middleware が対応するテーマへ 301 する。
 */
/**
 * オンデマンド ISR（24時間）。generateStaticParams は **空配列** を返す (キー列を返さない)。
 * 関数が無いと revalidate を書いても実行時の ISR が効かず毎リクエスト描画になり、キー列を返すと
 * ビルド時に R2 を読めず notFound が焼かれる (2026-06-22 障害)。理由の全文は ranking/[rankingKey]/page.tsx、
 * 契約は __tests__/render-mode-contract.test.ts (CF-CPU-ISR-01)。
 */
export async function generateStaticParams(): Promise<Array<{ areaCode: string; cityCode: string; themeSlug: string }>> {
  return [];
}

export const revalidate = 86400;

function resolvePage(areaCode: string, cityCode: string, themeSlug: string) {
  const context = getCityRouteContext(areaCode, cityCode);
  const theme = ALL_THEMES.find((t) => t.themeKey === themeSlug);
  const municipalitySlug = MUNICIPALITY_THEME_FOR_PREFECTURE_THEME[themeSlug];
  const municipalityTheme = municipalitySlug ? MUNICIPALITY_THEME_CATALOGS[municipalitySlug] : undefined;
  if (!context || !theme || !isAreaTheme(themeSlug) || !municipalityTheme || municipalityTheme.status !== 'active') {
    return null;
  }
  return { context, theme: forMunicipalityTheme(theme), municipalityTheme };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { areaCode, cityCode, themeSlug } = await params;
  const resolved = resolvePage(areaCode, cityCode, themeSlug);
  if (!resolved) return { title: 'ページが見つかりません', robots: 'noindex, follow' };
  const { context, theme } = resolved;
  // 「兵庫県西宮市の労働・賃金」(同じ名前の市区町村があるので県名を付け、間の空白は外す)
  const title = `${context.pref.areaName}${context.cityShortName}の${theme.title}`;
  return {
    title,
    description: `${context.pref.areaName}${context.cityShortName}の${theme.title}の指標を、県内・全国の順位とあわせて並べます。`,
    // 人口の多い市から段階的に検索に出す (オーナー決定 2026-10-31・範囲は city-theme-index-stage.ts)
    robots: isCityThemeIndexable(cityCode, themeSlug) ? 'index, follow' : 'noindex, follow',
    alternates: { canonical: hrefFor('city-theme', { areaCode, cityCode, themeSlug }) },
  };
}

export default async function CityThemePage({ params }: PageProps) {
  const { areaCode, cityCode, themeSlug } = await params;
  const resolved = resolvePage(areaCode, cityCode, themeSlug);
  if (!resolved) {
    // 旧 市区町村×分野の URL が middleware を通らずに届いたとき (開発環境など) も同じ移り先へ
    const legacyTheme = AREA_CATEGORY_TO_THEME[themeSlug];
    const context = getCityRouteContext(areaCode, cityCode);
    if (context && UrlPolicy.cityCategory.isKnown(themeSlug)) {
      permanentRedirect(
        legacyTheme && Object.hasOwn(MUNICIPALITY_THEME_FOR_PREFECTURE_THEME, legacyTheme)
          ? hrefFor('city-theme', { areaCode, cityCode, themeSlug: legacyTheme })
          : context.cityBasePath
      );
    }
    notFound();
  }
  const { context, theme } = resolved;
  const specialWardCodes = getSpecialWardCodes();

  const loaded = await Promise.all(
    // 対応する市区町村テーマ (1 対 1 の対応と、市区町村テーマ側から寄せた分) の指標をまとめる (4 段目でそろえた)
    municipalityMetricKeysForPrefectureTheme(theme.themeKey).map(async (rankingKey) => {
      // 読み取りの失敗は投げる。欠けた画面を返すと ISR が 24 時間保存する
      const { item, values } = await readMunicipalityRanking(rankingKey);
      if (!item || !values) return null;
      const row = values.values.find((v) => v.areaCode === cityCode);
      if (!row) return null;
      const prefectureRow = buildMunicipalityPrefectureRanking(values.values, areaCode, specialWardCodes)?.rows.find(
        (r) => r.areaCode === cityCode
      );
      return { rankingKey, item, values, row, prefectureRank: prefectureRow?.prefectureRank ?? null };
    })
  );
  const metrics = loaded.filter((entry) => entry !== null);
  // 財政の指標の推移 (照合した観測値から作った派生ファイル)。まだ無い県・町は図なしで値だけを出す
  const trendKeys = new Set<string>(CITY_FINANCE_TREND_METRIC_KEYS);
  const trend = metrics.some((metric) => trendKeys.has(metric.rankingKey)) ? await readCityFinanceTrend(areaCode) : null;
  const trendViews = new Map(
    metrics.flatMap(({ rankingKey }) => {
      const view = trendKeys.has(rankingKey) ? cityFinanceTrendView(trend, cityCode, rankingKey as CityFinanceTrendMetricKey) : null;
      return view ? [[rankingKey, view] as const] : [];
    })
  );
  const trendType = trend?.cities[cityCode]?.type ?? null;
  const metricByKey = new Map(metrics.map((metric) => [metric.rankingKey, metric]));
  // 値のある指標だけを、市区町村テーマのまとまりに分ける。まとまりが 1 つのテーマは見出しを出さない (h1 と同じ意味になる)
  const groups = municipalityMetricGroupsForPrefectureTheme(theme.themeKey)
    .map((group) => ({ ...group, metrics: group.metricKeys.flatMap((key) => metricByKey.get(key) ?? []) }))
    .filter((group) => group.metrics.length > 0);
  const trendGroupSlugs = new Set(
    groups.filter((group) => group.metrics.some((metric) => trendViews.has(metric.rankingKey))).map((group) => group.slug)
  );
  const prefectureCities = prefectureCityOptions(areaCode);

  return (
    <PageShell>
      <PanelGrid>
        <ThemeRegionNav
          themeKey={theme.themeKey}
          themes={MUNICIPALITY_SWITCHER_THEMES}
          areaContext={{ areaCode }}
          hasAreaPages
          hasMunicipalityPages
          scopeHrefs={scopeHrefsForPrefectureTheme(theme.themeKey)}
          current="city"
          city={{ code: cityCode, name: context.cityShortName }}
          prefectureCities={prefectureCities}
        />
        <PageHeader title={`${context.pref.areaName}${context.cityShortName}の${theme.title}`} />
        {/* この市区町村の全分野 (データブック) へ戻る入口。地域の Sheet は市区町村×テーマにしか移れない */}
        {UrlPolicy.city.isIndexable(areaCode, cityCode) && (
          <p className="px-4 text-sm">
            <Link href={hrefFor('city', { areaCode, cityCode })} className="text-primary hover:underline">
              {context.cityShortName}の全分野の指標を見る ›
            </Link>
          </p>
        )}

        {themeSlug === 'local-finance' && (
          <CityFinanceExercise
            areaCode={areaCode}
            cityCode={cityCode}
            cityName={context.cityShortName}
            specialWard={specialWardCodes.has(cityCode)}
            trend={trend}
          />
        )}

        {metrics.length === 0 ? (
          <p role="status" className="p-4 text-sm text-muted-foreground">
            {context.cityShortName}の値を準備しています。しばらくしてから再度ご確認ください。
          </p>
        ) : (
          <>
            {groups.length > 1 && (
              <nav aria-label="このページの項目" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {groups.map((group) => (
                  <a key={group.slug} href={`#${group.slug}`} className="text-primary hover:underline">
                    {group.title}
                  </a>
                ))}
              </nav>
            )}
            {groups.map((group) => (
              <PanelGrid
                as="section"
                key={group.slug}
                id={group.slug}
                aria-label={groups.length > 1 ? group.title : undefined}
                className="scroll-mt-16"
              >
                {groups.length > 1 && <SectionHeader title={group.title} hideRule className="mb-0" />}
                {trendGroupSlugs.has(group.slug) && (
                  <>
                    <ChartLegend
                      items={[
                        { label: context.cityShortName, color: 'hsl(var(--chart-1))', marker: 'line' },
                        ...(trendType ? [{ label: cityFinanceTypeLabel(trendType), color: 'hsl(var(--muted-foreground))', marker: 'dashed-line' as const }] : []),
                        { label: CITY_FINANCE_NATIONAL_LABEL, color: 'hsl(var(--muted-foreground))', marker: trendType ? ('dotted-line' as const) : ('dashed-line' as const) },
                      ]}
                      className="px-4"
                    />
                    <p className="px-4 text-xs text-muted-foreground">
                      推移の線は {trend?.years[0]}〜{trend?.years.at(-1)} 年度の決算カードの値です。中央値は、その年度に値のある団体だけで数えています。
                    </p>
                  </>
                )}
                <StatTileGrid>
                  {group.metrics.map(({ rankingKey, item, values, row, prefectureRank }) => {
                    const trendView = trendViews.get(rankingKey);
                    return (
                    <StatTile
                      key={rankingKey}
                      label={
                        <Link href={municipalityMetricHref(rankingKey, areaCode)} className="hover:underline">
                          {municipalityRankingDisplayTitle(item)}
                        </Link>
                      }
                      value={row.value.toLocaleString('ja-JP', { maximumFractionDigits: 2 })}
                      unit={formatUnitForDisplay(values.unit) || undefined}
                      meta={[
                        values.yearName,
                        prefectureRank ? `県内 ${prefectureRank}位` : null,
                        `全国 ${row.rank.toLocaleString('ja-JP')}位 / ${values.count.toLocaleString('ja-JP')}`,
                      ]
                        .filter(Boolean)
                        .join('・')}
                      chart={
                        trendView ? (
                          <CityFinanceTrendChart view={trendView} label={context.cityShortName} unit={formatUnitForDisplay(values.unit)} />
                        ) : undefined
                      }
                    />
                    );
                  })}
                </StatTileGrid>
              </PanelGrid>
            ))}
          </>
        )}
      </PanelGrid>
    </PageShell>
  );
}
