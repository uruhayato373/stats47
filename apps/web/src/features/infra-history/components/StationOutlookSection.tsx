import { TrainFront } from 'lucide-react';

import { SectionCard, ValueTable } from '@/components/surface';

import type { StationOutlook, StationOutlookFile } from '@stats47/gis/infra-history';

interface StationOutlookSectionProps {
  readonly name: string;
  readonly outlook: StationOutlook;
  readonly national: StationOutlookFile['national'];
}

const integer = (value: number) => value.toLocaleString('ja-JP');
const percent = (part: number, whole: number) => `${((part / whole) * 100).toFixed(1)}%`;
const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;

/** その県の駅の周りに住む人は、2050年にどうなるか */
export function StationOutlookSection({ name, outlook, national }: StationOutlookSectionProps) {
  const { compared, half, largest } = outlook;
  const rows = [
    { key: 'half', label: '半分以下になる', of: (counts: typeof national) => counts.half },
    { key: 'shrink', label: '減るが、半分より多く残る', of: (counts: typeof national) => counts.compared - counts.half - counts.grow },
    { key: 'grow', label: '増えるか、変わらない', of: (counts: typeof national) => counts.grow },
  ];
  return (
    <SectionCard title={`${name}の駅の周りの人口は2050年にどうなるか`} icon={<TrainFront />} headingAs="h2">
      <div className="space-y-3">
        <p>
          {name}の{integer(compared)}駅のうち、1km以内に住む人が2050年に2020年の半分以下になる駅は
          {half === 0 ? 'ありません' : `${integer(half)}駅（${percent(half, compared)}）です`}。全国では{percent(national.half, national.compared)}です。
        </p>
        <ValueTable
          ariaLabel={`${name}の駅の周りの人口の2050年までの変化`}
          columns={[
            { key: 'change', header: '1km以内に住む人', rowHeader: true },
            { key: 'count', header: '駅の数' },
            { key: 'share', header: '割合' },
            { key: 'national', header: '全国' },
          ]}
          rows={rows.map(({ key, label, of }) => ({
            key,
            cells: [label, `${integer(of(outlook))}駅`, percent(of(outlook), compared), percent(of(national), national.compared)],
          }))}
        />
        <h3 className="font-medium">1km以内に住む人が多い駅</h3>
        <ValueTable
          ariaLabel={`${name}で1km以内に住む人が多い駅の2050年までの変化`}
          scrollRegion
          columns={[
            { key: 'station', header: '駅', rowHeader: true },
            { key: 'y2020', header: '2020年' },
            { key: 'y2050', header: '2050年' },
            { key: 'change', header: '変化' },
          ]}
          rows={largest.map((station, index) => ({
            key: `${index}-${station.name}`,
            cells: [`${station.name}（${station.cityName}）`, `${integer(station.around2020)}人`, `${integer(station.around2050)}人`, signed(station.changePct)],
          }))}
        />
        <p className="text-xs text-muted-foreground">
          2025年度の駅の場所を固定し、駅から1km以内に中心がある500m四方の区画の人口を、2020年と2050年の推計で比べました。
          乗換駅は1駅と数え、2020年に1km以内に住む人が200人未満の駅は除いています。駅の利用者の数や、廃駅・路線の見直しの予定を示すものではありません。
          出典：国土交通省「国土数値情報 鉄道」「500mメッシュ別将来推計人口」を stats47 が加工
        </p>
      </div>
    </SectionCard>
  );
}
