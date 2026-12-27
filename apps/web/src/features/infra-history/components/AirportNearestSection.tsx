import { Plane } from 'lucide-react';

import { SectionCard, ValueTable } from '@/components/surface';

import { airportDisplayName, airportNearestAnswer } from '../lib/airport-nearest-answer';

import type { AirportNearest, InfraNetworkDefinition } from '@stats47/gis/infra-history';

interface AirportNearestSectionProps {
  readonly network: InfraNetworkDefinition;
  readonly name: string;
  readonly nearest: AirportNearest;
}

/** 表に 1 行ずつ出す最小の割合 (%)。これより少ない空港は「そのほか」にまとめる */
const ROW_MIN_SHARE_PCT = 5;

/** その県に住む人にとって、いちばん近い空港はどこか */
export function AirportNearestSection({ network, name, nearest }: AirportNearestSectionProps) {
  const main = nearest.nearest.filter((item) => item.sharePct >= ROW_MIN_SHARE_PCT);
  const others = nearest.nearest.slice(main.length);
  const othersPct = others.reduce((sum, item) => sum + item.sharePct, 0);
  return (
    <SectionCard title={`${name}に住む人にいちばん近い空港`} icon={<Plane />} headingAs="h2">
      <div className="space-y-3">
        <p>
          {airportNearestAnswer(network, name, nearest)}
          いちばん近い空港までの直線距離は平均{nearest.meanKm}kmで、50kmより遠い人は{nearest.over50kmPct}%です。
        </p>
        <ValueTable
          ariaLabel={`${name}に住む人のいちばん近い空港`}
          columns={[
            { key: 'airport', header: '空港', rowHeader: true },
            { key: 'share', header: 'いちばん近い人の割合' },
          ]}
          rows={[
            ...main.map((item) => ({
              key: item.name,
              cells: [airportDisplayName(network, item.name), `${item.sharePct}%`],
            })),
            ...(others.length > 0
              ? [{ key: 'others', cells: [`そのほか${others.length}か所`, `${othersPct.toFixed(1)}%`] }]
              : []),
          ]}
        />
        <p className="text-xs text-muted-foreground">
          {network.years.last}年度に定期便のあった空港を対象に、県の外の空港も含めて、500m四方の区画の中心からの直線距離を2020年の人口で数えました。
          行き先や便数、空港までの道のりは考えていません。出典：国土交通省「国土数値情報 空港時系列データ」「500mメッシュ別将来推計人口」を
          stats47 が加工
        </p>
      </div>
    </SectionCard>
  );
}
