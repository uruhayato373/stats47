import { formatReadableMagnitude } from '@stats47/data-configs/unit';

/**
 * 都道府県×テーマのページ (`/areas/<県>/<テーマ>`) の解説 (AREA-THEME-COMMENTARY-01)。
 *
 * 本文に書いてよい数は、その県のテーマの指標の値・年・順位 (`buildAreaThemeFacts`) と定義文の数だけで、
 * `auditAreaThemeCommentary` が確かめる。git の `data/areas/theme-commentary/<テーマ>/<県>.json` が本文の正本で、
 * デプロイ時にその回の配信値で監査を通ったものだけを R2 へ出す。
 */
export interface AreaThemeCommentary {
  schemaVersion: 1;
  themeKey: string;
  areaCode: string;
  /** 書いたときの各指標の年。配信値の年が変わったら公開しない (書き直しが要る) */
  basedOn: Array<{ rankingKey: string; yearCode: string }>;
  summary: string;
  faq: Array<{ question: string; answer: string }>;
}

/** 都道府県のランキングの配信値 (ランキングの values.json) のうち、事実に使う部分 */
export interface AreaThemeValuesInput {
  rankingKey: string;
  partitions: Array<{
    yearCode: string;
    values: Array<{ areaCode: string; areaName: string; yearName: string; value: number | null; unit: string; rank?: number | null }>;
  }>;
}

export interface AreaThemeFactMetric {
  rankingKey: string;
  label: string;
  yearCode: string;
  yearName: string;
  /** 読みやすい桁の値 (「59.3兆円」「28.16％」) */
  value: string;
  rank: number | null;
  areaCount: number;
  /** 1 位が値の大きい県か小さい県か (配信値の順位から決める) */
  rankOrder: '大きい順' | '小さい順' | null;
  /** 配信値の最初の年のこの県の値。年が 1 つしか無ければ null */
  earliest: { yearName: string; value: string } | null;
}

export interface AreaThemeFacts {
  themeKey: string;
  themeTitle: string;
  areaCode: string;
  areaName: string;
  metrics: AreaThemeFactMetric[];
}

export interface AreaThemeMetricInput {
  label: string;
  values: AreaThemeValuesInput;
}

/** 解説に渡す指標の上限。テーマの主な指標 (role が context 以外) を先頭からこの数まで */
export const AREA_THEME_COMMENTARY_METRIC_LIMIT = 8;

function latestPartition(values: AreaThemeValuesInput) {
  return [...values.partitions].sort((a, b) => b.yearCode.localeCompare(a.yearCode))[0];
}

function rankOrderOf(partition: AreaThemeValuesInput['partitions'][number]): AreaThemeFactMetric['rankOrder'] {
  const ranked = partition.values.filter((v) => typeof v.rank === 'number' && typeof v.value === 'number');
  const first = ranked.find((v) => v.rank === 1);
  const last = ranked.reduce<(typeof ranked)[number] | undefined>((a, v) => (!a || (v.rank ?? 0) > (a.rank ?? 0) ? v : a), undefined);
  if (!first || !last || first.value === last.value) return null;
  return (first.value as number) > (last.value as number) ? '大きい順' : '小さい順';
}

export function buildAreaThemeFacts(input: {
  themeKey: string;
  themeTitle: string;
  areaCode: string;
  metrics: readonly AreaThemeMetricInput[];
}): AreaThemeFacts {
  let areaName = '';
  const metrics: AreaThemeFactMetric[] = [];
  for (const { label, values } of input.metrics) {
    if (metrics.length >= AREA_THEME_COMMENTARY_METRIC_LIMIT) break;
    const latest = latestPartition(values);
    const own = latest?.values.find((v) => v.areaCode === input.areaCode);
    if (!latest || !own || typeof own.value !== 'number' || !Number.isFinite(own.value)) continue;
    areaName = own.areaName;
    const oldest = [...values.partitions].sort((a, b) => a.yearCode.localeCompare(b.yearCode))[0];
    const oldestOwn = oldest && oldest.yearCode !== latest.yearCode ? oldest.values.find((v) => v.areaCode === input.areaCode) : undefined;
    metrics.push({
      rankingKey: values.rankingKey,
      label,
      yearCode: latest.yearCode,
      yearName: own.yearName,
      value: formatReadableMagnitude(own.value, own.unit),
      rank: typeof own.rank === 'number' ? own.rank : null,
      areaCount: latest.values.filter((v) => typeof v.value === 'number').length,
      rankOrder: rankOrderOf(latest),
      earliest:
        oldestOwn && typeof oldestOwn.value === 'number'
          ? { yearName: oldestOwn.yearName, value: formatReadableMagnitude(oldestOwn.value, oldestOwn.unit) }
          : null,
    });
  }
  return { themeKey: input.themeKey, themeTitle: input.themeTitle, areaCode: input.areaCode, areaName, metrics };
}

export interface AreaThemeCommentaryAudit {
  blockers: string[];
  warnings: string[];
}

export const AREA_THEME_COMMENTARY_LENGTHS = { summary: [150, 450], faqAnswer: [30, 200] } as const;
const SPECULATIVE = ['のはず', 'と思われる', 'だろう', 'と考えられる', '壊滅', '致命的'];
const NUMBER_PATTERN = /[-−]?\d[\d,]*(?:\.\d+)?/g;

function collectNumbers(value: unknown, out: number[]): void {
  if (typeof value === 'number' && Number.isFinite(value)) out.push(value);
  else if (Array.isArray(value)) for (const entry of value) collectNumbers(entry, out);
  else if (value && typeof value === 'object') for (const entry of Object.values(value)) collectNumbers(entry, out);
  else if (typeof value === 'string')
    for (const match of value.matchAll(NUMBER_PATTERN)) out.push(Number(match[0].replace(/,/g, '').replace('−', '-')));
}

/** 本文の数が許された数のどれかと (本文に書いた桁で丸めて) 一致するか。符号は問わない */
function matchesAllowed(token: string, allowed: readonly number[]): boolean {
  const text = token.replace(/,/g, '').replace('−', '-');
  const written = Math.abs(Number(text));
  const decimals = text.includes('.') ? text.split('.')[1].length : 0;
  const tolerance = 0.5 * 10 ** -decimals + 1e-9;
  return allowed.some((value) => Math.abs(Math.abs(value) - written) <= tolerance);
}

/**
 * 公開前の決定的な監査。blockers が 1 件でもあれば公開しない。
 * `facts` はその回の配信値から作り直したもの。`metricText` は指標の定義文 (定義に出てくる年や年齢の数を許すため)。
 */
export function auditAreaThemeCommentary(
  content: AreaThemeCommentary,
  facts: AreaThemeFacts,
  metricText: readonly string[] = [],
): AreaThemeCommentaryAudit {
  const blockers: string[] = [];
  const warnings: string[] = [];
  if (content.themeKey !== facts.themeKey) blockers.push(`themeKey が違う: ${content.themeKey}`);
  if (content.areaCode !== facts.areaCode) blockers.push(`areaCode が違う: ${content.areaCode}`);
  for (const { rankingKey, yearCode } of content.basedOn) {
    const metric = facts.metrics.find((m) => m.rankingKey === rankingKey);
    if (!metric) blockers.push(`${rankingKey}: 書いたときの指標が今の事実に無い (書き直しが要る)`);
    else if (metric.yearCode !== yearCode)
      blockers.push(`${rankingKey}: 書いたときの年 ${yearCode} と配信値の年 ${metric.yearCode} が違う (書き直しが要る)`);
  }

  const texts: Array<[string, string]> = [
    ['summary', content.summary],
    ...content.faq.flatMap((entry, index): Array<[string, string]> => [
      [`faq[${index}].question`, entry.question],
      [`faq[${index}].answer`, entry.answer],
    ]),
  ];
  for (const [field, text] of texts) if (!text.trim()) blockers.push(`${field} が空`);
  const [summaryMin, summaryMax] = AREA_THEME_COMMENTARY_LENGTHS.summary;
  if (content.summary.length < summaryMin || content.summary.length > summaryMax)
    blockers.push(`summary の長さ ${content.summary.length} 字が ${summaryMin}〜${summaryMax} 字の外`);
  const [answerMin, answerMax] = AREA_THEME_COMMENTARY_LENGTHS.faqAnswer;
  content.faq.forEach((entry, index) => {
    if (entry.answer.length < answerMin || entry.answer.length > answerMax)
      blockers.push(`faq[${index}].answer の長さ ${entry.answer.length} 字が ${answerMin}〜${answerMax} 字の外`);
  });
  if (content.faq.length < 3 || content.faq.length > 4) blockers.push(`faq は 3〜4 問 (現在 ${content.faq.length})`);

  const allowed: number[] = [];
  collectNumbers(facts.metrics, allowed);
  collectNumbers(metricText, allowed);
  for (const [field, text] of texts) {
    for (const match of text.matchAll(NUMBER_PATTERN))
      if (!matchesAllowed(match[0], allowed)) blockers.push(`${field}: 根拠の無い数「${match[0]}」`);
    for (const phrase of SPECULATIVE) if (text.includes(phrase)) blockers.push(`${field}: 推測の表現「${phrase}」`);
  }
  if (facts.areaName && !content.summary.includes(facts.areaName)) warnings.push('summary に県名が無い');
  return { blockers, warnings };
}

/** git に置いた解説の形を確かめる。形が違えば例外 */
export function parseAreaThemeCommentary(raw: unknown): AreaThemeCommentary {
  const value = raw as Partial<AreaThemeCommentary> | null;
  const isText = (entry: unknown): entry is string => typeof entry === 'string';
  if (
    !value ||
    value.schemaVersion !== 1 ||
    !isText(value.themeKey) ||
    !/^\d{5}$/.test(value.areaCode ?? '') ||
    !Array.isArray(value.basedOn) ||
    !value.basedOn.every((entry) => isText(entry?.rankingKey) && isText(entry?.yearCode)) ||
    !isText(value.summary) ||
    !Array.isArray(value.faq) ||
    !value.faq.every((entry) => isText(entry?.question) && isText(entry?.answer))
  ) {
    throw new Error('area theme commentary の形が違う');
  }
  return value as AreaThemeCommentary;
}

/** R2 のキー。ページと公開の段が同じ関数で引く */
export function areaThemeCommentaryKeyPath(areaCode: string, themeKey: string): string {
  if (!/^\d{5}$/.test(areaCode) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(themeKey))
    throw new Error(`area theme commentary のキーが不正: ${areaCode}/${themeKey}`);
  return `app/areas/${areaCode}/themes/${themeKey}/commentary.json`;
}
