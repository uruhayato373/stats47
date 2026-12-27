/** 地価公示 (L01-26) の住宅地の標準地。価格は円/m2、駅までの距離は原典の道路距離 (m)。 */
import { to2DigitPrefCode } from '@stats47/area';

import { R2, ensure, topoPoints, type Run } from './common';

export const PRICE_YEAR = 2026;
/** 原典が価格を持つ最初の年。L01_062 から 1 年に 1 列ずつ並ぶ。 */
const FIRST_YEAR = 1983;
const FIRST_COLUMN = 62;
const RESIDENTIAL = '000';

export interface LandPoint {
  x: number; y: number; city: string; pref: string; id: string; address: string; station: string;
  /** 最寄り駅までの道路距離 (m)。原典が 0 の 11 地点は、距離の記載が無いものとして null にする。 */
  stationM: number | null;
  price: number;
  /** その年に調査の対象でなければ 0。 */
  priceIn(year: number): number;
}

export async function residentialPoints(run: Run): Promise<LandPoint[]> {
  const list = JSON.parse((await run.fetchInput(`${R2}/app/geo/datasets/L01/item.json`)).toString('utf8')) as { version: string; assets: { key: string }[] };
  run.check('地価公示の版が 26 で、ファイルが 1 つ', list.version === '26' && list.assets.length === 1);
  const all = topoPoints(await run.fetchInput(`${R2}/${list.assets[0]!.key}`));
  run.check('価格の年がすべて 2026 年', all.every((f) => f.p.L01_007 === PRICE_YEAR), { points: all.length });
  const column = (year: number) => `L01_${String(FIRST_COLUMN + year - FIRST_YEAR).padStart(3, '0')}`;
  const out = all.filter((f) => f.p.L01_002 === RESIDENTIAL).map((f): LandPoint => {
    const p = f.p as Record<string, number | string>;
    const distance = Number(p.L01_050);
    ensure(Number.isFinite(distance) && distance >= 0, `${p.L01_025}: 駅までの距離 ${p.L01_050}`);
    return {
      x: f.x, y: f.y, city: String(p.L01_001), pref: to2DigitPrefCode(String(p.L01_001)), id: `${p.L01_001}-${p.L01_002}-${p.L01_003}`,
      address: String(p.L01_025).replace(/　/g, ''), station: String(p.L01_048), stationM: distance === 0 ? null : distance, price: Number(p.L01_008),
      priceIn: (year) => Number(p[column(year)]),
    };
  });
  run.check('最後の価格の列 = 公示価格 (列と年の対応)', out.every((p) => p.priceIn(PRICE_YEAR) === p.price && p.price > 0));
  const rate = new Map(all.map((f) => [`${f.p.L01_001}-${f.p.L01_002}-${f.p.L01_003}`, Number(f.p.L01_009)]));
  const kept = out.filter((p) => p.priceIn(PRICE_YEAR - 1) > 0);
  run.check('前年の価格から計算した変動率 = 原典の変動率', kept.every((p) => Math.abs((p.price / p.priceIn(PRICE_YEAR - 1) - 1) * 100 - rate.get(p.id)!) <= 0.051), { continuing: kept.length, newPoints: out.length - kept.length });
  run.check('標準地の番号が重ならない', new Set(out.map((p) => p.id)).size === out.length);
  return out;
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const half = sorted.length >> 1;
  return sorted.length % 2 ? sorted[half]! : (sorted[half - 1]! + sorted[half]!) / 2;
}
export const ratioPct = (value: number | null) => (value === null ? null : Math.round(value * 1000) / 10);

/** 県と最寄り駅の名前で組にする。 */
export function byStation(points: readonly LandPoint[]) {
  const out = new Map<string, LandPoint[]>();
  for (const p of points) if (p.stationM !== null) out.set(`${p.pref}:${p.station}`, [...(out.get(`${p.pref}:${p.station}`) ?? []), p]);
  return out;
}
