
import { ValueTable } from '@/components/surface';

import type { GeoLandslidePrefDetail, GeoLandslideCounts } from '@stats47/gis';

const n = (v: number, scale = 1) =>
  (v / scale).toLocaleString('ja-JP', { maximumFractionDigits: 4 });
export function GeoLandslideAudit({
  detail,
}: {
  detail: GeoLandslidePrefDetail;
}) {
  if (detail.status !== 'available')
    return <p role="status">{detail.reason} 欠測は0として扱いません。</p>;
  const s = detail.summary,
    groups: [string, GeoLandslideCounts, number][] = [
      ['人口（人）', s, 10000],
      ['市町村役場等（施設）', s.facilities.administrative, 1],
      ['公的集会施設（施設）', s.facilities.meeting, 1],
    ];
  return (
    <div className="space-y-4">
      <p className="text-sm">
        各行の「区域データの外・警戒区域のみ・特別警戒区域」は重なりのない3区分で、足すと右端の全体に一致します。両方の区域に入る場所は特別警戒区域に数えます。特別警戒区域が必ず警戒区域の中にあるとは仮定していません。
      </p>
      <div className="min-w-0 overflow-x-auto">
        <ValueTable
          scrollRegion
          ariaLabel="土砂災害曝露の合計の検算"
          columns={[
            { key: 'label', header: '対象', rowHeader: true },
            { key: 'outside', header: '区域データの外' },
            { key: 'warningOnly', header: '警戒区域のみ' },
            { key: 'special', header: '特別警戒区域' },
            { key: 'total', header: '全体' },
          ]}
          rows={groups.map(([label, g, scale]) => ({
            key: label,
            cells: [label, ...g.exclusiveScaled.map((v) => n(v, scale)), n(g.totalScaled, scale)],
          }))}
        />
      </div>
      <div className="min-w-0 overflow-x-auto">
        <ValueTable
          scrollRegion
          ariaLabel="現象別人口、重複あり"
          columns={[
            { key: 'name', header: '現象', rowHeader: true },
            { key: 'warning', header: '警戒区域の人口' },
            { key: 'special', header: '特別警戒区域の人口' },
            { key: 'union', header: 'どちらかの区域の人口' },
          ]}
          rows={['急傾斜地の崩壊', '土石流', '地すべり'].map((name, i) => ({
            key: name,
            cells: [
              name,
              n(s.warningPhenomenonScaled[i]!, 10000),
              n(s.specialPhenomenonScaled[i]!, 10000),
              n(s.phenomenonScaled[i]!, 10000),
            ],
          }))}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        現象間には重複があります。合算しないでください。特別警戒区域の中で、警戒区域の外にあるメッシュの人口：
        {n(s.redOutsideWarningScaled, 10000)}人。
      </p>
      <p className="text-sm">
        区画の全体が1つの区域に入る人口は {n(s.lowerScaled, 10000)}
        人、区域に少しでも重なる区画の人口は {n(s.upperScaled, 10000)}
        人です。区画の中のどこに人が住んでいるかは分からないため、その分の幅を示しています。統計の信頼区間ではありません。区域の境界にかかる区画の人口は{' '}
        {n(s.boundaryScaled, 10000)}人です。
      </p>
      <p className="text-xs text-muted-foreground">
        元データの区画 {n(s.rawRecords)}件＝人が住む区画 {n(s.records)}件＋人口0の区画{' '}
        {n(s.zeroRecords)}件。ほかの県の区域にも入る区画は{' '}
        {n(s.crossSourcePrefectureRecords)}件あり、人口は元データの市区町村コードの県に数えています。
      </p>
    </div>
  );
}
