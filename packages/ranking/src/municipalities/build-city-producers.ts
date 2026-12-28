import type { CityProducerRow, CityProducersSnapshot } from '../types/city-producers';
import type { MunicipalityEntity } from '@stats47/area';

/** 農林業センサス・漁業センサスの 1 行。地域は JIS コードを持たず、`愛知県_豊田市` の形の名前だけがある */
export interface ProducerSourceRow {
  areaName: string;
  total: number;
  individual: number;
}

/** 漁業センサスの海区 (例: 太平洋北区・瀬戸内海区・北海道太平洋北区) と、北海道の振興局の段 */
const INTERMEDIATE_AREA = /^(?:(?:北海道)?(?:太平洋|日本海|東シナ海|瀬戸内海).*区|.+振興局)$/;

/**
 * 地域の名前から、県と市区町村の行だけを取り出す。名前は `愛知県_豊田市`、海区や振興局のある県は
 * `福岡県_瀬戸内海区_北九州市` のように間の段が入る。2 つの海区にまたがる八雲町などは名前の後ろに海区の注記が付く。その下の旧市区町村・漁業地区の行は捨てる。
 */
function parseAreaName(areaName: string): { prefecture: string; city: string | null } | null {
  const [prefecture, ...rest] = areaName.split('_');
  if (rest.length === 0) return { prefecture: prefecture!, city: null };
  const local = rest.filter((part) => !INTERMEDIATE_AREA.test(part));
  return local.length === 1 ? { prefecture: prefecture!, city: local[0]!.replace(/（[^）]+区）$/, '') } : null;
}

/**
 * 市区町村コード → 経営体数。海区で分かれる市は足す。
 * 県ごとに市区町村の和が原表の県の計と一致しなければ止める (名前の突き合わせの漏れと二重数えを止めるため)。
 */
export function buildCityProducerRows(
  entities: readonly MunicipalityEntity[],
  rows: readonly ProducerSourceRow[],
  yearCode: string
): Map<string, CityProducerRow> {
  const cities = entities.filter((entity) => entity.disposition === 'publishable');
  const codeByName = new Map(cities.map((entity) => [entity.name.replace(/\s+/g, '_'), entity.code]));
  if (codeByName.size !== cities.length) throw new Error('municipality names are not unique within a prefecture');
  const prefectureCodeByName = new Map(cities.map((entity) => [entity.name.split(/\s+/)[0]!, entity.prefectureCode]));

  const prefectureTotals = new Map<string, number>();
  const counts = new Map<string, { total: number; individual: number }>();
  for (const row of rows) {
    const area = parseAreaName(row.areaName);
    if (!area) continue;
    const prefectureCode = prefectureCodeByName.get(area.prefecture);
    if (!prefectureCode) continue; // 全国・農業地域
    if (area.city === null) {
      prefectureTotals.set(prefectureCode, row.total);
      continue;
    }
    const code = codeByName.get(`${area.prefecture}_${area.city}`);
    if (!code) continue;
    const current = counts.get(code) ?? { total: 0, individual: 0 };
    counts.set(code, { total: current.total + row.total, individual: current.individual + row.individual });
  }

  const result = new Map<string, CityProducerRow>();
  for (const [prefectureCode, prefectureTotal] of prefectureTotals) {
    const members = cities.flatMap((entity) => {
      const count = entity.prefectureCode === prefectureCode ? counts.get(entity.code) : undefined;
      return count && count.total > 0 ? [{ code: entity.code, ...count }] : [];
    });
    const added = members.reduce((sum, member) => sum + member.total, 0);
    if (added !== prefectureTotal) throw new Error(`producers do not add up to the prefecture: ${prefectureCode} ${added} != ${prefectureTotal}`);
    for (const member of members) {
      if (member.individual > member.total) throw new Error(`individual producers exceed the total: ${member.code}`);
      result.set(member.code, {
        yearCode,
        total: member.total,
        individual: member.individual,
        prefectureTotal,
        prefectureRank: members.filter((other) => other.total > member.total).length + 1,
        prefectureCityCount: members.length,
      });
    }
  }
  return result;
}

const integer = (value: number) => value.toLocaleString('ja-JP', { maximumFractionDigits: 0 });

/** 節の頭の文。 */
export function cityProducersLead(producers: Pick<CityProducersSnapshot, 'farming' | 'fishing'>, cityShortName: string, prefName: string): string {
  const describe = (label: string, row: CityProducerRow) =>
    `${label}は${row.yearCode}年に${integer(row.total)}で、${prefName}で経営体がある${row.prefectureCityCount}市区町村のうち${row.prefectureRank}番目の多さです。`;
  return [
    producers.farming && describe(`${cityShortName}の農業経営体`, producers.farming),
    producers.fishing && describe(producers.farming ? '海で漁業を営む経営体' : `${cityShortName}で海の漁業を営む経営体`, producers.fishing),
  ]
    .filter(Boolean)
    .join('');
}
