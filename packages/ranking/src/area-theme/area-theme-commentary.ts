import { fetchPrefectures } from '@stats47/area';
import { NATIONAL_AREA_CODE } from '@stats47/area/area-code';
import { formatReadableMagnitude } from '@stats47/data-configs/unit';

import { formatFeaturedValueDisplay } from '../utils/ranking-value-display';

import type { RankingItem } from '../types/ranking-item';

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
  /** 章ごとの解説 (任意)。章の見出しのすぐ下に出す。無い章は何も出さない */
  chapters?: AreaThemeChapterCommentary[];
}

/** 1 つの章の解説。その章の指標どうしの関係から言えることだけを書く */
export interface AreaThemeChapterCommentary {
  /** テーマのカタログの sections[].key */
  key: string;
  body: string;
  /** 本文の根拠にした指標と、書いたときの年。監査はこの指標の事実だけを根拠として認める */
  basedOn: Array<{ rankingKey: string; yearCode: string }>;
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
  /** 章の事実だけが持つ、系列の動き。年が 1 つしか無ければ null */
  trend?: AreaThemeFactTrend | null;
}

/** 章の図 (推移) から読める形。向きは最初の年と最新の年の、表示する桁での比較 */
export interface AreaThemeFactTrend {
  change: '増えた' | '減った' | '同じ';
  highest: { yearName: string; value: string };
  lowest: { yearName: string; value: string };
}

/** 1 つの章の事実 (章に並ぶ指標のうち、その県の値があるもの) */
export interface AreaThemeChapterFacts {
  key: string;
  title: string;
  /** 章の「読むときの注意」(カタログの sections[].description) */
  description: string | null;
  metrics: AreaThemeFactMetric[];
  /** rankingKey → 指標の題・副題・説明 (定義に出てくる数を監査で許し、読み方の注意の根拠にする) */
  definitions: Record<string, string[]>;
}

export interface AreaThemeFacts {
  themeKey: string;
  themeTitle: string;
  areaCode: string;
  areaName: string;
  metrics: AreaThemeFactMetric[];
  /** 章ごとの事実。章の解説を扱わない呼び元 (県のトップ・全国) では無い */
  chapters?: AreaThemeChapterFacts[];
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

/** 1 指標の配信値から、その県の事実を作る。その県の最新の値が無ければ null */
function factMetricOf({ label, values }: AreaThemeMetricInput, areaCode: string): { areaName: string; metric: AreaThemeFactMetric } | null {
  const latest = latestPartition(values);
  const own = latest?.values.find((v) => v.areaCode === areaCode);
  if (!latest || !own || typeof own.value !== 'number' || !Number.isFinite(own.value)) return null;
  const oldest = [...values.partitions].sort((a, b) => a.yearCode.localeCompare(b.yearCode))[0];
  const oldestOwn = oldest && oldest.yearCode !== latest.yearCode ? oldest.values.find((v) => v.areaCode === areaCode) : undefined;
  return {
    areaName: own.areaName,
    metric: {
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
    },
  };
}

export function buildAreaThemeFacts(input: {
  themeKey: string;
  themeTitle: string;
  areaCode: string;
  metrics: readonly AreaThemeMetricInput[];
}): AreaThemeFacts {
  let areaName = '';
  const metrics: AreaThemeFactMetric[] = [];
  for (const metricInput of input.metrics) {
    if (metrics.length >= AREA_THEME_COMMENTARY_METRIC_LIMIT) break;
    const fact = factMetricOf(metricInput, input.areaCode);
    if (!fact) continue;
    areaName = fact.areaName;
    metrics.push(fact.metric);
  }
  return { themeKey: input.themeKey, themeTitle: input.themeTitle, areaCode: input.areaCode, areaName, metrics };
}

/** 章の構成に使う、テーマのカタログの部分 */
export interface AreaThemeChapterCatalog {
  metrics: ReadonlyArray<{ rankingKey: string; shortLabel: string }>;
  metricGroups?: ReadonlyArray<{ key: string; rankingKeys: readonly string[] }>;
  sections?: ReadonlyArray<{ key: string; title: string; description?: string; metricGroupKeys: readonly string[] }>;
}

export interface AreaThemeChapterPlan {
  key: string;
  title: string;
  description: string | null;
  metrics: Array<{ rankingKey: string; label: string }>;
}

/** カタログの章と、その章のカードに並ぶ指標 (画面に出るものなので role が context のものも含む)。指標の無い章は入れない */
export function areaThemeChapterPlans(catalog: AreaThemeChapterCatalog): AreaThemeChapterPlan[] {
  const labels = new Map(catalog.metrics.map((metric) => [metric.rankingKey, metric.shortLabel]));
  const groups = new Map((catalog.metricGroups ?? []).map((group) => [group.key, group.rankingKeys]));
  return (catalog.sections ?? []).flatMap((section) => {
    const keys = [...new Set(section.metricGroupKeys.flatMap((key) => [...(groups.get(key) ?? [])]))];
    if (keys.length === 0) return [];
    return [{
      key: section.key,
      title: section.title,
      description: section.description ?? null,
      metrics: keys.map((rankingKey) => ({ rankingKey, label: labels.get(rankingKey) ?? rankingKey })),
    }];
  });
}

function trendOf(values: AreaThemeValuesInput, areaCode: string): AreaThemeFactTrend | null {
  const points = [...values.partitions]
    .sort((a, b) => a.yearCode.localeCompare(b.yearCode))
    .flatMap((partition) => {
      const own = partition.values.find((v) => v.areaCode === areaCode);
      return own && typeof own.value === 'number' && Number.isFinite(own.value)
        ? [{ raw: own.value, yearName: own.yearName, value: formatReadableMagnitude(own.value, own.unit) }]
        : [];
    });
  if (points.length < 2) return null;
  const first = points[0];
  const last = points[points.length - 1];
  const highest = points.reduce((a, p) => (p.raw > a.raw ? p : a));
  const lowest = points.reduce((a, p) => (p.raw < a.raw ? p : a));
  return {
    change: first.value === last.value ? '同じ' : last.raw > first.raw ? '増えた' : '減った',
    highest: { yearName: highest.yearName, value: highest.value },
    lowest: { yearName: lowest.yearName, value: lowest.value },
  };
}

/** 章の事実を配信値から作る。生成と公開前の監査が同じ関数を使う */
export function buildAreaThemeChapterFacts(input: {
  areaCode: string;
  plans: readonly AreaThemeChapterPlan[];
  /** rankingKey → 配信値と定義文。配信されていない指標は無くてよい */
  sources: ReadonlyMap<string, { values: AreaThemeValuesInput; text: readonly string[] }>;
}): AreaThemeChapterFacts[] {
  return input.plans.map((plan) => {
    const metrics: AreaThemeFactMetric[] = [];
    const definitions: Record<string, string[]> = {};
    for (const { rankingKey, label } of plan.metrics) {
      const source = input.sources.get(rankingKey);
      const fact = source ? factMetricOf({ label, values: source.values }, input.areaCode) : null;
      if (!source || !fact) continue;
      metrics.push({ ...fact.metric, trend: trendOf(source.values, input.areaCode) });
      definitions[rankingKey] = [...source.text];
    }
    return { key: plan.key, title: plan.title, description: plan.description, metrics, definitions };
  });
}

export interface AreaThemeCommentaryAudit {
  /** 1 件でもあれば解説の全体を公開しない */
  blockers: string[];
  warnings: string[];
  /** 章の key → その章だけを公開しない理由。ほかの章と summary・faq は公開してよい */
  chapterBlockers: Record<string, string[]>;
}

export const AREA_THEME_COMMENTARY_LENGTHS = { summary: [150, 450], faqAnswer: [30, 200], chapter: [60, 200] } as const;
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

/** 原因の断定になる語。章の解説は図と指標から読める関係だけを書く */
const CAUSAL = ['原因', '要因', '背景', '影響', 'おかげ', 'せいで', '結果として', 'につながって', '説明でき', '説明しき', '説明がつ'];
/** 数の事実ではない言い回し (「1世帯あたり」「2つとも」)。根拠の照合から外す */
const COUNTING_PHRASES = /1(?:人|世帯|事業所|店|施設|日|か月|ヶ月|年)(?:あ|当)たり|[1-9]つ/g;
/** 章の解説に書いてよい順位の数 (これより多いと順位の列挙になる) */
const CHAPTER_MAX_RANKS = 2;
const CHAPTER_MAX_SENTENCES = 3;
/** 章の文字の 2 つ組のうち、比べる文と共通する割合の上限 (summary・ほかの章の言い換えを止める) */
export const AREA_THEME_CHAPTER_MAX_OVERLAP = 0.6;

function sentencesOf(text: string): string[] {
  return text.split('。').map((sentence) => sentence.trim()).filter(Boolean);
}

function bigramsOf(text: string): Set<string> {
  const plain = text.replace(/[\s、。「」（）()・]/g, '');
  const out = new Set<string>();
  for (let i = 0; i + 1 < plain.length; i++) out.add(plain.slice(i, i + 2));
  return out;
}

/** `text` の文字の 2 つ組のうち `other` にもある割合 (0〜1) */
export function textOverlap(text: string, other: string): number {
  const own = bigramsOf(text);
  if (own.size === 0) return 0;
  const against = bigramsOf(other);
  let shared = 0;
  for (const gram of own) if (against.has(gram)) shared++;
  return shared / own.size;
}

function repeats(text: string, other: string): boolean {
  const others = new Set(sentencesOf(other));
  return sentencesOf(text).some((sentence) => others.has(sentence)) || textOverlap(text, other) > AREA_THEME_CHAPTER_MAX_OVERLAP;
}

/** 章の解説の監査。根拠はその章が basedOn に挙げた指標の事実だけで、ほかの章や summary の数は使えない */
export function auditAreaThemeChapters(
  chapters: readonly AreaThemeChapterCommentary[],
  facts: AreaThemeFacts,
  summary: string,
): Record<string, string[]> {
  const blockers: Record<string, string[]> = {};
  const add = (key: string, message: string) => (blockers[key] ??= []).push(message);
  const otherPrefectures = fetchPrefectures().map((pref) => pref.prefName).filter((name) => name !== facts.areaName);
  chapters.forEach((chapter, index) => {
    const { key, body } = chapter;
    const chapterFacts = facts.chapters?.find((entry) => entry.key === key);
    if (!chapterFacts) return add(key, 'テーマのカタログに無い章');
    if (chapters.findIndex((entry) => entry.key === key) !== index) add(key, '同じ章の解説が 2 つある');
    const metrics: AreaThemeFactMetric[] = [];
    for (const { rankingKey, yearCode } of chapter.basedOn) {
      const metric = chapterFacts.metrics.find((entry) => entry.rankingKey === rankingKey);
      if (!metric) add(key, `${rankingKey}: 書いたときの指標が今の章の事実に無い (書き直しが要る)`);
      else if (metric.yearCode !== yearCode)
        add(key, `${rankingKey}: 書いたときの年 ${yearCode} と配信値の年 ${metric.yearCode} が違う (書き直しが要る)`);
      else metrics.push(metric);
    }
    if (chapter.basedOn.length === 0) add(key, '根拠にした指標が無い');

    const [min, max] = AREA_THEME_COMMENTARY_LENGTHS.chapter;
    if (body.length < min || body.length > max) add(key, `長さ ${body.length} 字が ${min}〜${max} 字の外`);
    if (sentencesOf(body).length > CHAPTER_MAX_SENTENCES) add(key, `文が ${CHAPTER_MAX_SENTENCES} つより多い`);

    const allowed: number[] = [];
    collectNumbers(metrics, allowed);
    collectNumbers(metrics.map((metric) => chapterFacts.definitions[metric.rankingKey] ?? []), allowed);
    collectNumbers(chapterFacts.description, allowed);
    for (const match of body.replace(COUNTING_PHRASES, '').matchAll(NUMBER_PATTERN))
      if (!matchesAllowed(match[0], allowed)) add(key, `根拠の無い数「${match[0]}」`);
    // 順位は値や年の数と偶然一致しても通さない
    const ranks = [...body.matchAll(/(\d{1,4})\s{0,4}位/g)].map((match) => Number(match[1]));
    for (const rank of ranks) if (!metrics.some((metric) => metric.rank === rank)) add(key, `事実に無い順位「${rank}位」`);
    if (ranks.length > CHAPTER_MAX_RANKS) add(key, `順位が ${ranks.length} つある (${CHAPTER_MAX_RANKS} つまで。順位の列挙にしない)`);

    for (const phrase of SPECULATIVE) if (body.includes(phrase)) add(key, `推測の表現「${phrase}」`);
    // 指標の名前にその語が入っているとき (例: 「影響」を含む指標名) は原因の断定ではない
    const withoutLabels = metrics.reduce((text, metric) => text.split(metric.label).join(''), body);
    for (const phrase of CAUSAL) if (withoutLabels.includes(phrase)) add(key, `原因を述べる表現「${phrase}」`);
    for (const name of otherPrefectures) if (body.includes(name)) add(key, `ほかの県の名前「${name}」`);

    if (repeats(body, summary)) add(key, 'summary と同じ内容の繰り返し');
    for (const earlier of chapters.slice(0, index))
      if (earlier.key !== key && repeats(body, earlier.body)) add(key, `章 ${earlier.key} と同じ内容の繰り返し`);
  });
  return blockers;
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
  return { blockers, warnings, chapterBlockers: auditAreaThemeChapters(content.chapters ?? [], facts, content.summary) };
}

/** 監査に落ちた章を外す。残る章が無ければ chapters ごと外す */
export function withoutBlockedChapters(content: AreaThemeCommentary, chapterBlockers: Record<string, string[]>): AreaThemeCommentary {
  const { chapters, ...rest } = content;
  const kept = (chapters ?? []).filter((chapter) => !chapterBlockers[chapter.key]);
  return kept.length > 0 ? { ...rest, chapters: kept } : rest;
}

function isBasedOn(value: unknown): value is AreaThemeCommentary['basedOn'] {
  return Array.isArray(value) && value.every((entry) => typeof entry?.rankingKey === 'string' && typeof entry?.yearCode === 'string');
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
    !isBasedOn(value.basedOn) ||
    !isText(value.summary) ||
    !Array.isArray(value.faq) ||
    !value.faq.every((entry) => isText(entry?.question) && isText(entry?.answer)) ||
    (value.chapters !== undefined &&
      (!Array.isArray(value.chapters) ||
        !value.chapters.every((entry) => isText(entry?.key) && isText(entry?.body) && isBasedOn(entry?.basedOn))))
  ) {
    throw new Error('area theme commentary の形が違う');
  }
  return value as AreaThemeCommentary;
}

/**
 * 県のトップ (`/areas/<県>`) の解説に使う予約のテーマキー。カタログのテーマではなく、県のデータブックの「特徴」から事実を作る。
 * 本文の置き場は `data/areas/theme-commentary/overview/<県>.json`。
 */
export const AREA_OVERVIEW_THEME_KEY = 'overview';
export const AREA_OVERVIEW_THEME_TITLE = 'データで見る特徴';
/** 県のトップの「特徴」カードと同じ件数 (上位・下位それぞれ) */
export const AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP = 4;
/** テーマのトップ (`/themes/<テーマ>`) の全国の解説で、事実の県名の欄に入れる名前 */
export const NATIONAL_AREA_NAME = '全国';

/**
 * R2 のキー。ページと公開の段が同じ関数で引く。
 * 全国 (00000) はテーマのトップの URL に合わせて `app/themes/<テーマ>/commentary.json`、
 * 県のトップ (overview) は `app/areas/<県>/commentary.json`、それ以外は都道府県×テーマのページ。
 */
export function areaThemeCommentaryKeyPath(areaCode: string, themeKey: string): string {
  if (!/^\d{5}$/.test(areaCode) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(themeKey))
    throw new Error(`area theme commentary のキーが不正: ${areaCode}/${themeKey}`);
  const isNational = areaCode === NATIONAL_AREA_CODE;
  const isOverview = themeKey === AREA_OVERVIEW_THEME_KEY;
  if (isNational && isOverview) throw new Error(`area theme commentary のキーが不正: 全国の overview は無い`);
  if (isNational) return `app/themes/${themeKey}/commentary.json`;
  if (isOverview) return `app/areas/${areaCode}/commentary.json`;
  return `app/areas/${areaCode}/themes/${themeKey}/commentary.json`;
}

/** 公式の全国の系列 (R2 `app/japan/<key>/series.json` の rows) の 1 行 */
export interface NationalSeriesRow {
  yearCode: string;
  yearName: string;
  value: number;
  unit: string;
}

/**
 * 公式の全国の系列を、事実の組み立て (`buildAreaThemeFacts`) が読む配信値の形に直す。
 * 地域は全国 (00000) の 1 行だけで、順位は無い (null)。
 */
export function nationalSeriesToValuesInput(rankingKey: string, rows: readonly NationalSeriesRow[]): AreaThemeValuesInput {
  return {
    rankingKey,
    partitions: rows.map((row) => ({
      yearCode: row.yearCode,
      values: [
        { areaCode: NATIONAL_AREA_CODE, areaName: NATIONAL_AREA_NAME, yearName: row.yearName, value: row.value, unit: row.unit, rank: null },
      ],
    })),
  };
}

/**
 * 県のトップの「特徴」1 件 (`selectAreaHighlights` の結果) のうち、事実に使う部分。
 * ranking は area-profile に依存できない (逆向きの依存がある) ので、形だけを受け取る。
 */
export interface AreaOverviewHighlightInput {
  rankingKey: string;
  label: string;
  value: number;
  unit: string;
  rank: number;
  /** 表示用の年 (yearName) */
  year: string;
  isKakei: boolean;
  /** 1 位が最大値 (desc) か最小値 (asc) か */
  rankDirection?: 'desc' | 'asc';
  /** 指標の定義の表示単位 (`getMetricConfig(key)?.display`)。ページの「特徴」の表と同じ書き方にするため */
  valueDisplay?: RankingItem['valueDisplay'];
}

/**
 * 県のトップの解説の事実を「特徴」から作る。値はページの「特徴」の表 (AreaHighlightList) と同じ書き方
 * (`formatFeaturedValueDisplay` = 表示単位・倍率・小数桁)。年は yearName をそのまま yearCode に使い、
 * データブックの年や選ばれる指標が変わったら basedOn の監査で公開を止める。
 */
export function buildAreaOverviewFacts(input: {
  areaCode: string;
  areaName: string;
  areaCount: number;
  highlights: readonly AreaOverviewHighlightInput[];
}): AreaThemeFacts {
  return {
    themeKey: AREA_OVERVIEW_THEME_KEY,
    themeTitle: AREA_OVERVIEW_THEME_TITLE,
    areaCode: input.areaCode,
    areaName: input.areaName,
    metrics: input.highlights.map((h) => {
      const shown = formatFeaturedValueDisplay({ unit: h.unit, valueDisplay: h.valueDisplay }, String(h.value));
      return {
        rankingKey: h.rankingKey,
        label: h.isKakei ? `${h.label} (県庁所在市の値)` : h.label,
        yearCode: h.year,
        yearName: h.year,
        value: `${shown.value}${shown.unit}`,
        rank: h.rank,
        areaCount: input.areaCount,
        rankOrder: h.rankDirection === 'desc' ? '大きい順' : h.rankDirection === 'asc' ? '小さい順' : null,
        earliest: null,
      };
    }),
  };
}
