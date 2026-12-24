import { fetchPrefectures } from '@stats47/area';
import { hrefFor } from '@stats47/data-configs/content/href';
import { isMunicipalityPrefectureRankingPage } from '@stats47/data-configs/geo-scope';
import { normalizeUnitsInText } from '@stats47/data-configs/unit';

import { RailLinksCard } from '@/components/rail';

import { readNeighborMunicipalityRankings } from './server';

const NEIGHBOR_LIMIT = 6;

interface Props {
  rankingKey: string;
  /** 県別ページでは県コードを渡し、同じ県の県内ランキングへつなぐ */
  prefCode?: string;
}

/** 市区町村ランキングから、同じテーマの隣の指標へ進む導線 (例: 製造品出荷額 → 粗付加価値額)。 */
export async function NeighborMunicipalityRankings({ rankingKey, prefCode }: Props) {
  const pages = await readNeighborMunicipalityRankings({
    rankingKey,
    limit: NEIGHBOR_LIMIT,
    isAvailable: prefCode ? (key) => isMunicipalityPrefectureRankingPage(key, prefCode) : undefined,
  });
  if (!pages.length) return null;
  const prefName = prefCode && fetchPrefectures().find((prefecture) => prefecture.prefCode === prefCode)?.prefName;
  return (
    <RailLinksCard
      title={prefName ? `${prefName}のほかの市区町村ランキング` : '同じ分野の市区町村ランキング'}
      layout="list"
      trackingSurface="municipality_related"
      items={pages.map((page) => ({
        id: page.id,
        contentId: page.id,
        trackingLabel: page.id,
        href: prefCode ? hrefFor('municipality-pref-ranking', { rankingKey: page.key, prefCode }) : page.href,
        label: normalizeUnitsInText(page.title),
      }))}
    />
  );
}
