import type { CityAccessDistance, CityAccessFacility, CityAccessSnapshot, CityAccessZone } from '../types/city-access';

/** 計算の側 (記事の data/evidence) の 1 組: 市区町村の表・全国の値・(あれば) いちばん近い施設の名前。 */
export interface CityAccessSource {
  cities: readonly Record<string, string>[];
  national: number;
  nearest?: readonly Record<string, string>[];
}

/** 海を越えた先の施設しか無い島などの行は出さない。直線距離が暮らしの目安にならないため。 */
export const MAX_MEAN_KM = 200;

/** 順位に使える市区町村 (区画が 20 以上・国勢調査の人口とのずれが 1 割未満) の行だけを使う。 */
const usable = (row: Record<string, string>) => row.municipality === '1' && row.excluded === '';

export function buildCityAccess(
  distances: Record<CityAccessFacility, CityAccessSource>,
  zones: Record<CityAccessZone, CityAccessSource & { column: string }>
): Map<string, CityAccessSnapshot> {
  const number = (row: Record<string, string>, column: string) => {
    const value = Number(row[column]);
    if (!row[column] || !Number.isFinite(value)) throw new Error(`city access: ${row.code} ${column} is not a number`);
    return value;
  };
  const out = new Map<string, CityAccessSnapshot>();
  const entry = (code: string) => {
    if (!out.has(code)) out.set(code, { schemaVersion: 1, areaCode: code, distances: [], zones: [] });
    return out.get(code)!;
  };
  for (const [facility, source] of Object.entries(distances) as [CityAccessFacility, CityAccessSource][]) {
    const nearest = new Map(source.nearest?.map((row) => [row.code!, { name: row.facility!, sharePct: number(row, 'sharePct') }]));
    for (const row of source.cities.filter(usable)) {
      const meanKm = number(row, 'meanKm');
      if (source.nearest && !nearest.has(row.code!)) throw new Error(`city access: ${facility} has no nearest name for ${row.code}`);
      if (meanKm <= MAX_MEAN_KM) entry(row.code!).distances.push({ facility, meanKm, nationalMeanKm: source.national, nearest: nearest.get(row.code!) ?? null });
    }
  }
  for (const [zone, source] of Object.entries(zones) as [CityAccessZone, CityAccessSource & { column: string }][])
    for (const row of source.cities.filter(usable)) {
      const snapshot = out.get(row.code!);
      snapshot?.zones.push({ zone, pct: number(row, source.column), nationalPct: source.national });
    }
  for (const [code, snapshot] of out) if (snapshot.distances.length === 0) out.delete(code);
  return out;
}

const oneDecimal = (value: number) => value.toLocaleString('ja-JP', { maximumFractionDigits: 1 });

/** 節の頭の文。日々使う駅と大きな病院だけを書き、残りは表に任せる。 */
export function cityAccessLead(distances: readonly CityAccessDistance[], cityShortName: string): string {
  const mean = (facility: CityAccessFacility) => distances.find((d) => d.facility === facility);
  const [station, hospital] = [mean('station'), mean('hospital')];
  const parts = [
    station && `鉄道の駅まで${oneDecimal(station.meanKm)}km（全国${oneDecimal(station.nationalMeanKm)}km）`,
    hospital && `200床以上の病院まで${oneDecimal(hospital.meanKm)}km（全国${oneDecimal(hospital.nationalMeanKm)}km）`,
  ].filter(Boolean);
  return parts.length === 0 ? '' : `${cityShortName}に住む人から、いちばん近い所までの直線距離の平均は、${parts.join('、')}です。`;
}
