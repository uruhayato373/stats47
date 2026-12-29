import { getMetricConfig } from '@stats47/data-configs';
import { hrefFor } from '@stats47/data-configs/content/href';
import { resolveRankingValueDisplay } from '@stats47/ranking';
import { Trophy } from 'lucide-react';

import { PanelGrid } from '@/components/layout';
import { SectionHeader, SectionIndexLink } from '@/components/section';
import { getSurfaceCardClassName } from '@/components/surface';

import { AreaHighlightList, type AreaHighlightListItem } from './AreaHighlightList';

import type { AreaTopRankItem, AreaTopRanksSnapshot } from '@stats47/area-profile/server';

/** 県のトップに出す件数 */
const PREVIEW_LIMIT = 6;

function toListItem(item: AreaTopRankItem): AreaHighlightListItem {
  const notes = [
    ...(item.isKakei ? ['県庁所在市の値'] : []),
    ...(item.ties > 1 ? [`${item.ties}都道府県が同順位`] : []),
  ];
  return {
    rankingKey: item.rankingKey,
    label: item.label,
    rank: item.rank,
    value: item.value,
    unit: item.unit,
    display: resolveRankingValueDisplay(
      { unit: item.unit, valueDisplay: getMetricConfig(item.rankingKey)?.display },
      [item.value],
    ),
    year: item.year,
    tone: 'neutral',
    ...(notes.length > 0 ? { note: notes.join('・') } : {}),
  };
}

/** 全国 1〜3 位の指標の表 1 つ。該当が無ければ節ごと出さない */
export function AreaTopRanksSection({
  title,
  description,
  items,
}: {
  title: string;
  description?: string;
  items: readonly AreaTopRankItem[];
}) {
  if (items.length === 0) return null;
  return (
    <PanelGrid as="section">
      <SectionHeader title={title} description={description} className="mb-0" />
      <div className={getSurfaceCardClassName({ className: 'p-0' })}>
        <AreaHighlightList items={items.map(toListItem)} rankScope="全国順位" />
      </div>
    </PanelGrid>
  );
}

/** 県のトップに出す「全国1位」の抜粋。続きは子ページで見る */
export function AreaTopRanksPreview({
  areaCode,
  areaName,
  snapshot,
}: {
  areaCode: string;
  areaName: string;
  snapshot: AreaTopRanksSnapshot | null;
}) {
  if (!snapshot || snapshot.first.length === 0) return null;
  return (
    <PanelGrid as="section">
      <SectionHeader
        icon={<Trophy aria-hidden />}
        title={`${areaName}の全国1位`}
        action={
          <SectionIndexLink href={hrefFor('area-no1', { areaCode })} label={`${areaName}の全国1位の一覧へ`}>
            {`1位〜3位の${snapshot.first.length + snapshot.runnerUp.length}件を見る`}
          </SectionIndexLink>
        }
        className="mb-0"
      />
      <div className={getSurfaceCardClassName({ className: 'p-0' })}>
        <AreaHighlightList items={snapshot.first.slice(0, PREVIEW_LIMIT).map(toListItem)} rankScope="全国順位" />
      </div>
    </PanelGrid>
  );
}
