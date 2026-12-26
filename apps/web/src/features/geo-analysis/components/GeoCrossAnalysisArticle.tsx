import type { ReactNode } from 'react';

import { notFound } from 'next/navigation';

import { to2DigitPrefCode } from '@stats47/area';
import { hrefFor } from '@stats47/data-configs/content/href';
import { GEO_ANALYSES, GEO_LAYERS, GEO_PUBLISHED_ANALYSES, geoPrefectureHref, isGeoAnalysisPublished } from '@stats47/data-configs/geo';
import { formatUnitForDisplay } from "@stats47/data-configs/unit";

import Link from '@/components/atoms/SiteLink';
import { Breadcrumbs, PageHeader, PageShell } from '@/components/layout';
import { PanelGrid } from '@/components/layout/PageShell';
import { SectionHeader } from '@/components/section';
import { SurfaceSection, ValueTable } from '@/components/surface';

import { RelatedContentNavigation } from '@/features/content-navigation/RelatedContentNavigation';

import { navSurfaceProps } from '@/lib/analytics/events';

import {
  formatGeoValue,
  GEO_CROSS_ANALYSIS_CONFIGS,
  type GeoCrossAnalysisSlug,
  readableDataPeriod,
  toGeoReaderTerms,
} from '../lib/geo-cross-analysis';
import { GEO_DEFAULT_PREF_CODE } from '../lib/geo-default-prefecture';
import { loadGeoAnalysisBundle } from '../lib/load-geo-analysis-snapshot';

import { GeoAnalysisTracker } from './GeoAnalysisTracker';
import { GeoContentPublicationSection } from './GeoContentPublicationSection';
import { GeoLandslideSummary } from './GeoLandslideSummary';
import { GeoLowElevationAttribution } from './GeoLowElevationAttribution';
import { GeoPublicFacilitySummary } from './GeoPublicFacilitySummary';
import { GeoSnowDesignationSummary } from './GeoSnowDesignationSummary';
import { GeoSpatialEvidenceExplorer } from './GeoSpatialEvidenceExplorer';

import type { PublicFacilityGroup } from '../lib/geo-public-facility-evidence';
import type { SpatialView } from '../lib/geo-spatial-evidence';

const inputCountLabels: Record<string, string> = {
  residentialLandPricePoints: '住宅地標準地点',
  stationGroups: '駅グループ',
  populatedMeshes: '人口のある1kmメッシュ',
  floodZipFiles: '洪水データファイル',
  floodFeatures: '洪水ポリゴン',
  matchedFloodFeatures: '人口メッシュに一致した洪水ポリゴン',
  elevationMeshes: '標高の3次メッシュ',
  elevationZipFiles: '標高データファイル',
  populationMeshesWithoutElevationRow: '標高の行がない人口メッシュ',
  elevationUnknownMeshesAmongPopulated: '標高不明の人口メッシュ',
  populationMeshes500m: '人口のある500mメッシュ',
  parentMeshes1km: '照合した1kmメッシュ',
  municipalityCodes: '市町村コード（原典・区を含む）',
  straddlingMeshes: '複数の市区町村にまたがる区画',
  halvedMeshes: '半分以下になる区画',
  belowOneMeshes: '推計が1人未満になる区画（0人を含む）',
  zeroPopulationMeshes2050: '2050年の原典値が0人の区画',
  secrecyMeshes2050: '2050年の秘匿記号が付く区画',
  sourceLabelledMunicipalityCodes: '合算・旧区の原典コード',
  unnamedMunicipalityCodes: '名称の対応が無い市町村コード',
};

interface Props {
  slug: GeoCrossAnalysisSlug;
  initialPrefCode?: string;
  initialStage?: SpatialView;
  initialFacilityGroup?: PublicFacilityGroup;
  contextLayer?: ReactNode;
}

export async function GeoCrossAnalysisArticle({
  slug,
  initialPrefCode = GEO_DEFAULT_PREF_CODE,
  initialStage = 'overlap',
  initialFacilityGroup = 'administrative',
  contextLayer,
}: Props) {
  const config = GEO_CROSS_ANALYSIS_CONFIGS[slug];
  const spec = GEO_ANALYSES.find((analysis) => analysis.slug === slug);
  const bundle = await loadGeoAnalysisBundle(slug);
  if (!spec) notFound();
  if (!bundle) {
    // 公開中の分析が読めないのは一時的な失敗。404 にすると「消えたページ」として保存されるので投げる
    if (!isGeoAnalysisPublished(slug)) notFound();
    throw new Error(`地域分析のデータを読めませんでした: ${slug}`);
  }
  const { snapshot, manifest: evidenceManifest } = bundle;

  const primaryMetric = snapshot.metrics.find(
    (metric) => metric.key === snapshot.primaryMetricKey
  );
  if (!primaryMetric) notFound();

  const generatedDate = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Tokyo',
  }).format(new Date(snapshot.generatedAt));

  const { actualAreas, expectedAreas } = snapshot.dataQuality;
  const coverageLabel =
    actualAreas === expectedAreas
      ? `${expectedAreas}都道府県すべて収録`
      : `${expectedAreas}都道府県のうち${actualAreas}都道府県を収録`;

  return (
    <PageShell>
      <GeoAnalysisTracker
        analysisId={spec.id}
        analysisSlug={spec.slug}
        geography={spec.geography}
        dataVersion={snapshot.dataVersion}
      />
      <Breadcrumbs
        items={[
          { label: 'ホーム', href: '/' },
          { label: '地域分析', href: '/geo' },
          { label: config.shortTitle },
        ]}
      />
      <PageHeader
        title={snapshot.title}
        description={snapshot.question}
        stats={[
          `${snapshot.rows.length}都道府県`,
          readableDataPeriod(snapshot.dataVersion),
          `${primaryMetric.label}（単位: ${formatUnitForDisplay(primaryMetric.unit)}）`,
        ]
          .filter(Boolean)
          .join(' ・ ')}
        meta={`データ生成 ${generatedDate} ・ ${coverageLabel}`}
      />

      {config.hazardMapUrl ? (
        <div
          role="note"
          className="bg-destructive/5 text-sm leading-relaxed"
        >
          <strong>
            この分析は避難判断や個別地点の安全確認には使えません。
          </strong>{' '}
          0%も安全を意味しません。住所ごとの確認は、自治体の最新情報と
          <a
            href={config.hazardMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 font-medium text-primary underline"
          >
            国のハザードマップポータル
          </a>
          を利用してください。
        </div>
      ) : null}

      <GeoSpatialEvidenceExplorer
        slug={slug}
        analysisId={spec.id}
        dataVersion={snapshot.dataVersion}
        initialPrefCode={initialPrefCode}
        initialView={initialStage}
        initialFacilityGroup={initialFacilityGroup}
        manifest={evidenceManifest}
      />
      <nav
        aria-label="入力データを単体で見る"
        className="mb-5 flex flex-wrap items-center gap-x-4 text-sm"
        {...navSurfaceProps('geo_layer_list')}
      >
        <span className="font-semibold">まず単体で見る：</span>
        {GEO_LAYERS.filter((layer) =>
          layer.related.some((related) => related === slug)
        ).map((layer) => (
          <Link
            key={layer.slug}
            href={`/geo/layers/${layer.slug}?pref=${initialPrefCode}`}
            className="inline-flex min-h-11 items-center text-primary underline"
          >
            {layer.name}
          </Link>
        ))}
      </nav>
      <PanelGrid id="prefecture-comparison" className="scroll-mt-24">
        <RelatedContentNavigation title="この地域分析をもっと読む" sourceId={`geo:${slug}`} kinds={['blog', 'theme', 'ranking']} surface="geo_related" />
        <SectionHeader
          title="空間判定の結果を都道府県で比較"
          description="県内の地点・メッシュの判定を集計した結果です。値の大小は地域の優劣を表しません。"
        />
      </PanelGrid>
      {slug === 'population-landslide-exposure' ? (
        <GeoLandslideSummary snapshot={snapshot} />
      ) : slug === 'population-snow-designation' ? (
        <GeoSnowDesignationSummary snapshot={snapshot} />
      ) : slug === 'population-public-facility-access' ? (
        <GeoPublicFacilitySummary snapshot={snapshot} />
      ) : (
        <>
          <SectionHeader
            title={config.mapTitle}
            description={config.mapSubtitle}
            hideRule
          />

          <SurfaceSection className="mt-6">
            <SectionHeader title="47都道府県の全データ" hideRule />
            <p className="mt-2 text-sm text-muted-foreground">
              空間判定の主指標が高い順です。横にスクロールすると、人口変化や標本数などの補助指標も確認できます。
            </p>
            <div className="mt-4 overflow-x-auto">
              {/* 折り返させると表が枠の幅まで縮み、390〜768px で県名が 1 文字ずつ縦に並んだ (2026-09-25)。
                  折り返さずに横へスクロールさせる */}
              <ValueTable
                className="whitespace-nowrap"
                scrollRegion
                ariaLabel="47都道府県の全データ"
                columns={[
                  { key: 'rank', header: '表示順' },
                  { key: 'area', header: '都道府県', rowHeader: true, align: 'left', className: 'whitespace-nowrap!' },
                  ...snapshot.metrics.map((metric) => ({ key: metric.key, header: metric.label })),
                ]}
                rows={snapshot.rows.map((row) => ({
                  key: row.areaCode,
                  cells: [
                    row.rank,
                    <Link
                      key="area"
                      className="text-primary underline"
                      href={geoPrefectureHref(slug, to2DigitPrefCode(row.areaCode))}
                      {...navSurfaceProps('geo_pref_table')}
                    >
                      {row.areaName}の地図
                    </Link>,
                    ...snapshot.metrics.map((metric) => formatGeoValue(metric, row.values[metric.key])),
                  ],
                }))}
              />
            </div>
          </SurfaceSection>
        </>
      )}
      <PanelGrid className="mt-6 lg:grid-cols-2">
        <SurfaceSection>
          <SectionHeader title="この記事で読み取れること" hideRule />
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
            {config.takeaways.map((takeaway) => (
              <li key={takeaway}>・{takeaway}</li>
            ))}
          </ul>
        </SurfaceSection>
        <SurfaceSection>
          <SectionHeader title="入力データの品質" hideRule />
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {toGeoReaderTerms(snapshot.dataQuality.coverageNote)}
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            {Object.entries(snapshot.dataQuality.inputCounts).map(
              ([key, value]) => (
                <div key={key}>
                  <dt className="text-xs text-muted-foreground">
                    {inputCountLabels[key] ?? key}
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    {value.toLocaleString('ja-JP')}
                  </dd>
                </div>
              )
            )}
          </dl>
        </SurfaceSection>
      </PanelGrid>

      <SurfaceSection id="methods" className="mt-6 scroll-mt-24">
        <SectionHeader title="方法・出典・限界" hideRule />
        <ol className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
          {snapshot.method.map((step, index) => (
            <li key={step}>
              {index + 1}. {toGeoReaderTerms(step)}
            </li>
          ))}
        </ol>

        <h3 className="mt-5 text-sm font-bold">指標の定義</h3>
        <dl className="mt-2 space-y-3 text-sm">
          {snapshot.metrics.map((metric) => (
            <div key={metric.key}>
              <dt className="font-medium">
                {metric.label}（{formatUnitForDisplay(metric.unit)}）
              </dt>
              <dd className="mt-0.5 text-muted-foreground">
                {toGeoReaderTerms(metric.description)}
              </dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-5 text-sm font-bold">注意点</h3>
        <ul className="mt-2 space-y-2 text-sm leading-relaxed text-muted-foreground">
          {snapshot.caveats.map((caveat) => (
            <li key={caveat}>・{toGeoReaderTerms(caveat)}</li>
          ))}
        </ul>

        <h3 className="mt-5 text-sm font-bold">一次資料</h3>
        <ul className="mt-2 space-y-2 text-sm">
          {snapshot.sources.map((source) => (
            <li key={`${source.datasetId}-${source.version}`}>
              <a
                className="font-medium text-primary underline"
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {source.name}
              </a>{' '}
              <span className="text-muted-foreground">
                （{source.datasetId} / v{source.version} / {source.license}）
              </span>
            </li>
          ))}
        </ul>
        {slug === 'population-low-elevation' ? (
          <GeoLowElevationAttribution manifest={evidenceManifest} />
        ) : null}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          上記の国土数値情報をもとにstats47が空間演算・集計・表示用加工を行いました（生成日:{' '}
          {generatedDate}）。
          国土交通省または原典提供者が本分析の内容を保証・推奨するものではありません。
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {slug === 'population-snow-designation' ||
          slug === 'population-landslide-exposure'
            ? '指定区域と人口の原典・検証記録は各県の検算データで確認できます。上記の生成日は取得日ではありません。'
            : slug === 'population-public-facility-access'
              ? '施設原典の取得日・人口原典の検証記録は各県の検算データで確認できます。上記の生成日は取得日ではありません。'
              : slug === 'population-low-elevation'
                ? '原典の取得日は上の「原典表示」に記載しています。上記の生成日は取得日ではありません。'
              : slug === 'population-district-change'
                ? '国土数値情報から公開ミラーへの初回取得日時は未記録です。ミラーから取得した日時は検算データに記録しています。上記の生成日は取得日ではありません。'
                : '元データを最初に取得した日時は記録がありません。上記の生成日は取得日ではありません。'}
          使ったデータの版・入力ファイルの指紋（SHA-256）・途中データは、下の「再現・検証データ」で確認できます。
        </p>
      </SurfaceSection>

      {contextLayer ? (
        <SurfaceSection className="mt-6">
          <SectionHeader
            title="補助レイヤー：駅別乗降客数"
            description="駅の利用規模を理解するための別データです。駅800m圏や人口比率の計算入力には使用していません。"
            hideRule
          />
          {contextLayer}
        </SurfaceSection>
      ) : null}

      <GeoContentPublicationSection
        slug={slug}
        prefCode2={initialPrefCode}
        manifest={evidenceManifest}
      />

      <SurfaceSection className="mt-6">
        <SectionHeader title="関連する地域分析" hideRule />
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm" {...navSurfaceProps('geo_analysis_list')}>
          {GEO_PUBLISHED_ANALYSES.filter((analysis) => analysis.slug !== slug).map(
            (analysis) => (
              <Link
                key={analysis.slug}
                className="font-medium text-primary underline"
                href={hrefFor('geo', { analysisSlug: analysis.slug })}
              >
                {analysis.title}
              </Link>
            )
          )}
        </div>
      </SurfaceSection>
    </PageShell>
  );
}
