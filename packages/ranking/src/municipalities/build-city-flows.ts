import { TOKYO_WARDS_AGGREGATE_CODE, type CityFlowDirection, type CityFlowPartner, type CityFlowSection } from '../types/city-flow';

import type { MunicipalityEntity } from '@stats47/area';

/** `focus` から見た相手 `partner` との人数 */
export interface CityFlowPair {
  focus: string;
  partner: string;
  value: number;
}

export interface BuildCityFlowDirectionInput {
  entities: readonly MunicipalityEntity[];
  pairs: readonly CityFlowPair[];
  /**
   * ほかの市区町村との間の総数 (原表の値)。相手が少ない組は原表で「その他」にまとめられるので、
   * 相手の和が総数より小さいことはある。大きいときは二重に数えているので止める。
   */
  totals: ReadonlyMap<string, number>;
}

export const CITY_FLOW_PARTNER_LIMIT = 10;

/**
 * 市区町村ごとの相手先の上位。原表には市と区の行が両方あるので、相手は公開対象の市区町村だけを数える。
 * 東京 23 区は、23 区の中から見るときは区ごと、外から見るときは 1 つにまとめる (少ない区が原表で伏せられるため、
 * 区ごとに出すと 23 区全体との結びつきが見えない)。
 */
export function buildCityFlowDirection(input: BuildCityFlowDirectionInput): Map<string, CityFlowDirection> {
  const publishable = new Map(input.entities.filter((entity) => entity.disposition === 'publishable').map((entity) => [entity.code, entity]));
  const aggregate = input.entities.find((entity) => entity.code === TOKYO_WARDS_AGGREGATE_CODE);
  if (!aggregate) throw new Error('Tokyo wards aggregate is missing from the municipality policy');
  const isTokyoWard = (code: string) => publishable.get(code)?.kind === 'special-ward';

  const byFocus = new Map<string, CityFlowPartner[]>();
  for (const { focus, partner, value } of input.pairs) {
    if (!publishable.has(focus) || focus === partner || value <= 0) continue;
    const entity = partner === aggregate.code ? aggregate : publishable.get(partner);
    if (!entity) continue;
    const fromTokyoWard = isTokyoWard(focus);
    if (fromTokyoWard ? entity === aggregate : isTokyoWard(partner)) continue;
    const rows = byFocus.get(focus) ?? [];
    rows.push({ areaCode: entity.code, areaName: entity.name, prefectureCode: entity.prefectureCode, value });
    byFocus.set(focus, rows);
  }

  const result = new Map<string, CityFlowDirection>();
  for (const focus of publishable.keys()) {
    const partners = byFocus.get(focus) ?? [];
    const total = input.totals.get(focus) ?? 0;
    const listed = partners.reduce((sum, partner) => sum + partner.value, 0);
    if (listed > total) throw new Error(`city flow partners exceed the total: ${focus} ${listed} > ${total}`);
    result.set(focus, {
      total,
      partners: partners.sort((a, b) => b.value - a.value || a.areaCode.localeCompare(b.areaCode)).slice(0, CITY_FLOW_PARTNER_LIMIT),
    });
  }
  return result;
}

/** 相手先が 1 つも分からない市区町村は節を出さない。 */
export function toCityFlowSection(
  yearCode: string,
  inflow: CityFlowDirection | undefined,
  outflow: CityFlowDirection | undefined
): CityFlowSection | null {
  if (!inflow || !outflow || (inflow.partners.length === 0 && outflow.partners.length === 0)) return null;
  return { yearCode, inflow, outflow };
}

const integer = (value: number) => value.toLocaleString('ja-JP', { maximumFractionDigits: 0 });

/** 相手の短い名前。別の県の市区町村には県名を付ける (同じ名前の市があるため)。 */
export function cityFlowPartnerLabel(partner: CityFlowPartner, focusPrefectureCode: string): string {
  const [prefectureName, ...rest] = partner.areaName.split(/\s+/);
  if (partner.areaCode === TOKYO_WARDS_AGGREGATE_CODE) return '東京23区';
  const name = rest.join('') || partner.areaName;
  return partner.prefectureCode === focusPrefectureCode ? name : `${name}（${prefectureName}）`;
}

/** 節の頭の文。通勤と引っ越しの、総数と最も多い相手を書く。 */
export function cityFlowLead(flow: { commute: CityFlowSection | null; migration: CityFlowSection | null }, cityShortName: string, prefectureCode: string): string {
  const top = (direction: CityFlowDirection) => (direction.partners[0] ? cityFlowPartnerLabel(direction.partners[0], prefectureCode) : null);
  const sentences: string[] = [];
  if (flow.commute) {
    const { inflow, outflow } = flow.commute;
    const from = top(inflow);
    const to = top(outflow);
    sentences.push(
      `${cityShortName}へ通勤してくる人は${integer(inflow.total)}人${from ? `（最多は${from}）` : ''}、${cityShortName}の外へ通勤する住民は${integer(outflow.total)}人${to ? `（最多は${to}）` : ''}です。`
    );
  }
  if (flow.migration) {
    const { inflow, outflow } = flow.migration;
    const net = inflow.total - outflow.total;
    const balance = net === 0 ? '転入と転出が同じ人数でした' : `${net > 0 ? '転入' : '転出'}が${integer(Math.abs(net))}人多くなりました`;
    sentences.push(`${flow.migration.yearCode}年の引っ越しは、転入${integer(inflow.total)}人、転出${integer(outflow.total)}人で、${balance}。`);
  }
  return sentences.join('');
}
