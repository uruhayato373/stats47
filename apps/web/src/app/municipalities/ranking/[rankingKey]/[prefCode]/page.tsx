import { Suspense } from 'react';

import { notFound } from 'next/navigation';

import { fetchPrefectures } from '@stats47/area';
import { getMetricConfig } from '@stats47/data-configs';
import { hrefFor } from '@stats47/data-configs/content/href';
import {
  MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING,
  isMunicipalityPrefectureRankingPage,
  scopeHrefsForMunicipalityRanking,
} from '@stats47/data-configs/geo-scope';
import {
  buildMunicipalityListNames,
  buildMunicipalityPrefectureRanking,
  buildMunicipalityPrefectureRankingMeta,
  buildMunicipalityPrefectureRankingSummary,
  municipalityAbsenceNote,
  municipalityPrefectureAreaLabel,
  municipalityRankingDisplayTitle,
  resolveMunicipalityValueDisplay,
} from '@stats47/ranking';

import Link from '@/components/atoms/SiteLink';
import { DistributionHistogram } from '@/components/charts/DistributionHistogram';
import { Breadcrumbs, PageHeader, PageShell } from '@/components/layout';
import { DataSourceList } from '@/components/molecules/DataSourceList';
import { StatisticsScopeNav } from '@/components/navigation';
import { SectionHeader } from '@/components/section';
import { ValueTable } from '@/components/surface';

import { NeighborMunicipalityRankings } from '@/features/content-navigation/NeighborMunicipalityRankings';
import {
  MunicipalityPrefectureLinks,
  MunicipalityRankingViewTracker,
  MunicipalityValueText,
  binMunicipalityValues,
} from '@/features/municipalities';
import {
  MunicipalityRankingMapSection,
  getComparableMunicipalityCodes,
  getSpecialWardCodes,
  readMunicipalityRanking,
} from '@/features/municipalities/server';
import { findDataProductForMunicipalityRanking, RankingDataProduct } from '@/features/products';
import { RememberViewedPrefecture } from '@/features/theme-dashboard/region-memory';

import { generateOGMetadata } from '@/lib/metadata/og-generator';

import { KNOWN_RANKING_KEYS } from '@/config/known-ranking-keys';
import { DEFAULT_OGP_IMAGE_PATH } from '@/config/site';

import type { Metadata } from 'next';

interface Params {
  rankingKey: string;
  prefCode: string;
}

/**
 * 「県名×市区町村ランキング」(MUNI-PREF-RANKING-ROUTE-01)。
 *
 * 全国版 (`/municipalities/ranking/<key>`) はクエリを読まず 1 指標 1 URL で revalidate する。旧 `?pref=` のリンクは
 * middleware が県別ページ (対象の指標) か全国版へ 301 する。県名を含む検索に届くよう、
 * 対象の指標 (MUNICIPALITY_PREFECTURE_RANKING_KEYS) だけ県ごとの独立ページにして canonical を自分に向ける。
 * 本文は配信値からテンプレートで組む (LLM で書かない)。
 *
 * オンデマンド ISR（24時間）。generateStaticParams は **空配列** を返す (キー列を返さない)。2026-12-28 まで
 * force-dynamic で、同じ URL を毎回約 1.2 秒かけて描き直し、Workers CPU の約 3 分の 2 を占めていた (CF-CPU-FOLLOWUP-01)。
 * 理由の全文は ranking/[rankingKey]/page.tsx、契約は __tests__/render-mode-contract.test.ts (CF-CPU-ISR-01)。
 */
export async function generateStaticParams(): Promise<Array<{ rankingKey: string; prefCode: string }>> {
  return [];
}

export const revalidate = 86400;

function findPrefecture(prefCode: string) {
  return fetchPrefectures().find((prefecture) => prefecture.prefCode === prefCode);
}

async function loadPrefectureRanking({ rankingKey, prefCode }: Params) {
  if (!isMunicipalityPrefectureRankingPage(rankingKey, prefCode)) return null;
  const prefecture = findPrefecture(prefCode);
  if (!prefecture) return null;
  const { item, values } = await readMunicipalityRanking(rankingKey);
  // 台帳で公開している指標なので、配信値が読めないのは一時的な失敗か配信漏れ。notFound にすると ISR が
  // 「見つかりません」を 24 時間保存するので投げる (500 は保存されない)
  if (!item || !values) {
    throw new Error(`市区町村ランキングの配信値を読めませんでした: ${rankingKey}/${prefCode}`);
  }
  const ranking = buildMunicipalityPrefectureRanking(values.values, prefCode, getSpecialWardCodes());
  // 比べる相手が少なすぎる県はページを作らない (薄いページにしない)
  if (!ranking || ranking.rows.length < MIN_MUNICIPALITIES_PER_PREFECTURE_RANKING) return null;
  return { item, values, ranking, prefecture };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const loaded = await loadPrefectureRanking(await params);
  if (!loaded) return {};
  const { item, values, ranking, prefecture } = loaded;
  const { title, description } = buildMunicipalityPrefectureRankingMeta(
    item,
    values,
    ranking,
    prefecture.prefName
  );
  return {
    title,
    description,
    alternates: {
      canonical: hrefFor('municipality-pref-ranking', {
        rankingKey: item.rankingKey,
        prefCode: prefecture.prefCode,
      }),
    },
    ...generateOGMetadata({ title, description, imageUrl: DEFAULT_OGP_IMAGE_PATH }),
  };
}

export default async function MunicipalityPrefectureRankingPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const loaded = await loadPrefectureRanking(await params);
  if (!loaded) notFound();
  const { item, values: snapshot, ranking, prefecture } = loaded;

  const displayTitle = municipalityRankingDisplayTitle(item);
  const areaLabel = municipalityPrefectureAreaLabel(ranking.hasSpecialWards);
  // 県内でランキングに居ない自治体の理由 (将来負担比率の「―」は該当なし、東京都の財政力指数は元の統計に区の値が無い)
  const absenceNote = municipalityAbsenceNote(snapshot.values, {
    comparableCodes: getComparableMunicipalityCodes(),
    specialWardCodes: getSpecialWardCodes(),
    absentValueReason: getMetricConfig(item.rankingKey)?.absentValueReason,
    prefectureCode: prefecture.prefCode,
  });
  const summary = buildMunicipalityPrefectureRankingSummary(ranking, {
    prefectureName: prefecture.prefName,
    unit: snapshot.unit,
    metricLabel: displayTitle,
  });
  const distribution = binMunicipalityValues(snapshot.values, {
    prefectureCode: prefecture.prefCode,
  });
  // 小数桁は全国のデータセットから 1 度だけ解決する (全国版と同じ桁で並べる)
  const precision = distribution?.precision ?? 0;
  const listName = buildMunicipalityListNames(ranking.rows.map((row) => row.areaName));
  const nationalHref = hrefFor('municipality-ranking', { rankingKey: item.rankingKey });
  const dataProduct = findDataProductForMunicipalityRanking(item.rankingKey);

  return (
    <PageShell>
      <RememberViewedPrefecture areaCode={prefecture.prefCode} />
      <MunicipalityRankingViewTracker
        rankingKey={item.rankingKey}
        title={item.title}
        yearCode={snapshot.yearCode}
      />
      <Breadcrumbs
        items={[
          { label: 'ホーム', href: '/' },
          { label: '市区町村', href: '/municipalities' },
          { label: displayTitle, href: nationalHref },
          { label: prefecture.prefName },
        ]}
      />
      <StatisticsScopeNav
        current="municipalities"
        hrefs={{
          ...scopeHrefsForMunicipalityRanking(item.rankingKey, (key) => KNOWN_RANKING_KEYS.has(key)),
          municipalities: nationalHref,
        }}
      />
      <PageHeader
        title={`${prefecture.prefName}の${areaLabel}${displayTitle}ランキング`}
        description={item.description}
        stats={`${snapshot.yearName}・${ranking.rows.length.toLocaleString('ja-JP')}${areaLabel}`}
      />

      <section aria-label="要点" className="text-sm leading-relaxed">
        {summary.map((sentence) => (
          <p key={sentence}>{sentence}</p>
        ))}
        <p className="mt-2">
          <Link href={nationalHref} className="text-primary hover:underline">
            全国{snapshot.count.toLocaleString('ja-JP')}市区町村のランキングを見る →
          </Link>
        </p>
      </section>

      {dataProduct && (
        <RankingDataProduct product={dataProduct} placement="municipality_ranking_pref_product" />
      )}

      {/* 仮の枠は実物 (見出し + 地図) の高さに合わせる。低いと、地図が届いたときに下の順位表が動く */}
      <Suspense fallback={<div className="mt-5 h-[33rem] animate-pulse bg-muted/40" aria-hidden />}>
        <MunicipalityRankingMapSection
          title={item.title}
          visualization={item.visualization}
          unit={snapshot.unit}
          decimalPlaces={precision}
          prefectureCode={prefecture.prefCode}
          values={snapshot.values}
        />
      </Suspense>

      <section aria-label={`${prefecture.prefName}の順位`} className="mt-5">
        <SectionHeader title={`${prefecture.prefName}の順位`} hideRule className="mb-2" />
        <div className="overflow-x-auto border border-border">
          <ValueTable
            scrollRegion
            ariaLabel={`${prefecture.prefName}の順位`}
            // 上位 10 件だけ見せ、残りは「全件を見る」で開く (畳んだ行も HTML に残る)
            fold={{ head: 10, tail: 0 }}
            columns={[
              { key: 'prefRank', header: '県内順位', className: 'w-20' },
              { key: 'area', header: areaLabel, rowHeader: true, align: 'left' },
              { key: 'value', header: '値' },
              { key: 'rank', header: '全国順位', className: 'w-24' },
            ]}
            rows={ranking.rows.map((row) => ({
              key: row.areaCode,
              cells: [
                `${row.prefectureRank}位`,
                <Link key="area" href={hrefFor('city', { areaCode: row.prefectureCode, cityCode: row.areaCode })}>
                  {listName(row.areaName)}
                </Link>,
                <MunicipalityValueText key="value" value={resolveMunicipalityValueDisplay(row.value, snapshot.unit, precision)} />,
                `${row.rank}位`,
              ],
            }))}
          />
        </div>
      </section>

      {distribution && (
        <section aria-label="全国分布" className="mt-5">
          <SectionHeader
            title="全国分布"
            // 図の読み方の文なので、操作の欄 (action・折り返さない) ではなく説明に置く。action だと幅 390px 以下で
            // 文が画面の右端を越えて切れていた (2026-12-21 の幅の点検)
            description={`縦線 = ${prefecture.prefName}の各${areaLabel}、濃い棒 = それを含む階級`}
            hideRule
            className="mb-0"
          />
          <div className="mt-2 border border-border p-2">
            <DistributionHistogram
              bins={distribution.bins}
              median={distribution.median}
              precision={distribution.precision}
              unit={snapshot.unit}
              prefLabel={prefecture.prefName}
              prefValues={distribution.prefValues}
              ariaLabel={`${displayTitle}の全国分布ヒストグラム`}
            />
          </div>
        </section>
      )}

      <NeighborMunicipalityRankings rankingKey={item.rankingKey} prefCode={prefecture.prefCode} />

      <MunicipalityPrefectureLinks
        rankingKey={item.rankingKey}
        title={`ほかの都道府県の${displayTitle}ランキング`}
        currentPrefectureCode={prefecture.prefCode}
      />

      <DataSourceList
        sources={[{ label: item.source.name, url: item.source.url, tables: [] }]}
        surface="municipality_source"
      />
      <footer className="mt-4 text-sm leading-relaxed text-muted-foreground">
        {absenceNote && <p>{absenceNote}</p>}
        <p>
          県内順位は全国順位の順に数え直したもので、全国で同じ順位の自治体は県内でも同じ順位です。政令指定都市は市全体の値で、行政区は含みません。欠測値は順位に入れていません。
        </p>
      </footer>
    </PageShell>
  );
}
