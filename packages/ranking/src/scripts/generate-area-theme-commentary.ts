#!/usr/bin/env tsx
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { lookupArea } from '@stats47/area';
import { NATIONAL_AREA_CODE, PREFECTURE_COUNT } from '@stats47/area/area-code';
import { getMetricConfig } from '@stats47/data-configs';
import { THEME_CATALOGS, type ThemeCatalog } from '@stats47/data-configs/theme-catalog';
import { R2_PUBLIC_ORIGIN, rankingR2Key } from '@stats47/r2-storage/keys';
import { japanR2Key } from '@stats47/stats-r2/types';

// area-profile は ranking に依存するので、package としては import できない (循環)。選定関数と databook の型・キーは
// 外の実行時 import を持たない純粋なファイルとして置かれている (select-area-highlights.ts の冒頭) ので相対パスで読む。
// SNS の .claude/scripts/sns/build-ig-area-props.ts と同じ読み方
import { selectAreaHighlights } from '../../../area-profile/src/highlights/select-area-highlights';
import { areaDatabookKeyPath, type AreaDatabookSnapshot } from '../../../area-profile/src/types/databook-snapshot';
import {
  AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP,
  AREA_OVERVIEW_THEME_KEY,
  areaThemeChapterPlans,
  auditAreaThemeCommentary,
  areaThemeCommentaryKeyPath,
  buildAreaOverviewFacts,
  buildAreaThemeChapterFacts,
  buildAreaThemeFacts,
  nationalSeriesToValuesInput,
  parseAreaThemeCommentary,
  withoutBlockedChapters,
  type AreaThemeChapterFacts,
  type AreaThemeCommentary,
  type AreaThemeCommentaryAudit,
  type AreaThemeFacts,
  type AreaThemeMetricInput,
  type AreaThemeValuesInput,
  type NationalSeriesRow,
} from '../area-theme/area-theme-commentary';

/**
 * 都道府県×テーマのページの解説 (AREA-THEME-COMMENTARY-01) を git の
 * data/areas/theme-commentary/<テーマ>/<県5桁>.json から読み、その回のランキングの配信値 (values.json) で
 * 監査して通ったものだけを <output-root>/app/areas/<県>/themes/<テーマ>/commentary.json へ書く。
 * 全国 (`<テーマ>/00000.json`) はテーマのトップの解説で、公式の全国の系列 (app/japan/<key>/series.json) で監査して
 * app/themes/<テーマ>/commentary.json へ書く。県のトップ (`overview/<県>.json`) は県のデータブックの「特徴」
 * (selectAreaHighlights) で監査して app/areas/<県>/commentary.json へ書く。キーは areaThemeCommentaryKeyPath が決める。
 * 章の解説 (chapters) は章ごとに監査し、落ちた章だけを外して残りを出す。
 * 監査に落ちたものは理由をログに残して出さない (デプロイは止めない)。市区町村ランキングの解説
 * (generate-municipality-ranking.ts の writeAuditedAiContent) と同じ扱い。年の一致は basedOn で監査済みなので、
 * 出力は本文そのまま (valuesGeneratedAt の印は持たない)。
 *
 * 使い方: npx tsx packages/ranking/src/scripts/generate-area-theme-commentary.ts --source-base <公開 R2 の URL> --output-root .local/r2
 */

const REPO_ROOT = fileURLToPath(new URL('../../../..', import.meta.url));
const COMMENTARY_DIR = path.join(REPO_ROOT, 'data', 'areas', 'theme-commentary');

interface RankingItemFile {
  item?: { title?: string | null; subtitle?: string | null; description?: string | null };
}

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

/** 解説に渡すテーマの主な指標 (role が context 以外を表示順に)。ラベルは shortLabel */
export function themeCommentaryMetrics(catalog: ThemeCatalog): Array<{ rankingKey: string; label: string }> {
  return catalog.metrics
    .filter((metric) => metric.role !== 'context')
    .map((metric) => ({ rankingKey: metric.rankingKey, label: metric.shortLabel }));
}

/** item.json の題・副題・説明 (定義に出てくる年や年齢の数を監査で許すため) */
export function metricTextOf(file: RankingItemFile | null): string[] {
  const item = file?.item;
  return [item?.title, item?.subtitle, item?.description].filter((text): text is string => typeof text === 'string' && text.length > 0);
}

export type AreaThemeCommentaryDecision =
  | { status: 'written'; content: AreaThemeCommentary; audit: AreaThemeCommentaryAudit }
  | { status: 'blocked'; audit: AreaThemeCommentaryAudit };

/** 1 件の解説を、その回の配信値から作り直した事実で監査して公開するかを決める (I/O なし) */
export function decideCommentaryWithFacts(input: {
  raw: unknown;
  facts: AreaThemeFacts;
  metricText: readonly string[];
}): AreaThemeCommentaryDecision {
  let content: AreaThemeCommentary;
  try {
    content = parseAreaThemeCommentary(input.raw);
  } catch (error) {
    return { status: 'blocked', audit: { blockers: [error instanceof Error ? error.message : String(error)], warnings: [], chapterBlockers: {} } };
  }
  const audit = auditAreaThemeCommentary(content, input.facts, input.metricText);
  return audit.blockers.length > 0 ? { status: 'blocked', audit } : { status: 'written', content: withoutBlockedChapters(content, audit.chapterBlockers), audit };
}

/** 県のトップの事実を databook から作る (I/O なし)。ページの「特徴」と同じ選定関数・件数 */
export function buildOverviewFactsFromDatabook(areaCode: string, databook: AreaDatabookSnapshot | null): AreaThemeFacts {
  const { top, bottom } = selectAreaHighlights(databook, { perGroup: AREA_OVERVIEW_HIGHLIGHTS_PER_GROUP });
  return buildAreaOverviewFacts({
    areaCode,
    areaName: lookupArea(areaCode)?.areaName ?? '',
    areaCount: PREFECTURE_COUNT,
    highlights: [...top, ...bottom].map((h) => ({ ...h, valueDisplay: getMetricConfig(h.rankingKey)?.display })),
  });
}

/** 1 件の解説を、置き場 (テーマ・県) とその回の配信値で監査して公開するかを決める (I/O なし) */
export function decideAreaThemeCommentary(input: {
  raw: unknown;
  themeKey: string;
  areaCode: string;
  themeTitle: string;
  metrics: readonly AreaThemeMetricInput[];
  metricText: readonly string[];
  chapterFacts?: AreaThemeChapterFacts[];
}): AreaThemeCommentaryDecision {
  const facts = buildAreaThemeFacts({
    themeKey: input.themeKey,
    themeTitle: input.themeTitle,
    areaCode: input.areaCode,
    metrics: input.metrics,
  });
  return decideCommentaryWithFacts({ raw: input.raw, facts: { ...facts, chapters: input.chapterFacts }, metricText: input.metricText });
}

/** 配信値を取る。404 は指標が配信されていない (null)。それ以外の失敗は例外 (配信値を読めずに判断しない) */
async function fetchJson<T>(url: string): Promise<T | null> {
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`fetch failed ${response.status}: ${url}`);
  return (await response.json()) as T;
}

async function listCommentaryFiles(): Promise<Array<{ themeKey: string; areaCode: string; file: string }>> {
  let themes: string[];
  try {
    themes = await readdir(COMMENTARY_DIR);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  const files: Array<{ themeKey: string; areaCode: string; file: string }> = [];
  for (const themeKey of themes.sort()) {
    const dir = path.join(COMMENTARY_DIR, themeKey);
    let names: string[];
    try {
      names = await readdir(dir);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOTDIR') continue;
      throw error;
    }
    for (const name of names.sort()) {
      if (!name.endsWith('.json')) continue;
      files.push({ themeKey, areaCode: name.replace(/\.json$/, ''), file: path.join(dir, name) });
    }
  }
  return files;
}

async function main(): Promise<void> {
  const sourceBase = (argValue('--source-base') ?? process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN).replace(/\/$/, '');
  const outputRoot = path.resolve(argValue('--output-root') ?? path.join(REPO_ROOT, '.local', 'r2'));
  const files = await listCommentaryFiles();
  // 同じ指標を県ごとに取り直さない (1 テーマの解説は最大 47 件)
  const valuesCache = new Map<string, Promise<AreaThemeValuesInput | null>>();
  const itemCache = new Map<string, Promise<RankingItemFile | null>>();
  const japanCache = new Map<string, Promise<{ rows?: NationalSeriesRow[] } | null>>();
  const cached = <T>(cache: Map<string, Promise<T | null>>, url: string) => {
    if (!cache.has(url)) cache.set(url, fetchJson<T>(url));
    return cache.get(url)!;
  };

  const counts = { written: 0, blocked: 0, chapters: 0, blockedChapters: 0 };
  const itemText = (rankingKey: string) =>
    cached<RankingItemFile>(itemCache, `${sourceBase}/${rankingR2Key(rankingKey, 'item')}`).then(metricTextOf);

  for (const { themeKey, areaCode, file } of files) {
    const label = `area-theme-commentary ${themeKey}/${areaCode}`;
    let keyPath: string;
    try {
      keyPath = areaThemeCommentaryKeyPath(areaCode, themeKey);
    } catch (error) {
      console.warn(`⛔ ${label} は公開しない: ${error instanceof Error ? error.message : String(error)}`);
      counts.blocked++;
      continue;
    }
    const raw = JSON.parse(await readFile(file, 'utf8')) as unknown;
    let decision: AreaThemeCommentaryDecision;
    if (themeKey === AREA_OVERVIEW_THEME_KEY) {
      // 県のトップ: カタログのテーマではなく、県のデータブックの「特徴」から事実を作る
      const databook = await fetchJson<AreaDatabookSnapshot>(`${sourceBase}/${areaDatabookKeyPath(areaCode)}`);
      const facts = buildOverviewFactsFromDatabook(areaCode, databook);
      const metricText = (await Promise.all(facts.metrics.map((m) => itemText(m.rankingKey)))).flat();
      decision = decideCommentaryWithFacts({ raw, facts, metricText });
    } else {
      const catalog = THEME_CATALOGS[themeKey];
      if (!catalog) {
        console.warn(`⛔ ${label} は公開しない: テーマ ${themeKey} がカタログに無い`);
        counts.blocked++;
        continue;
      }
      // 全国 (テーマのトップ) は公式の全国の系列だけを読む (47 県の平均を全国と呼ばない)
      const isNational = areaCode === NATIONAL_AREA_CODE;
      const leads = themeCommentaryMetrics(catalog);
      const fetched = await Promise.all(
        leads.map(async ({ rankingKey, label: metricLabel }) => {
          let values: AreaThemeValuesInput | null;
          if (isNational) {
            const series = await cached(japanCache, `${sourceBase}/${japanR2Key(rankingKey)}`);
            values = series?.rows?.length ? nationalSeriesToValuesInput(rankingKey, series.rows) : null;
          } else {
            values = await cached<AreaThemeValuesInput>(valuesCache, `${sourceBase}/${rankingR2Key(rankingKey, 'values')}`);
          }
          return { metric: values ? { label: metricLabel, values } : null, text: await itemText(rankingKey) };
        }),
      );
      // 章の解説がある県だけ、章に並ぶ指標 (context も含む) を読む
      let chapterFacts: AreaThemeChapterFacts[] | undefined;
      if (!isNational && (raw as Partial<AreaThemeCommentary>).chapters) {
        const plans = areaThemeChapterPlans(catalog);
        const keys = [...new Set(plans.flatMap((plan) => plan.metrics.map((metric) => metric.rankingKey)))];
        const sources = new Map<string, { values: AreaThemeValuesInput; text: string[] }>();
        await Promise.all(
          keys.map(async (rankingKey) => {
            const values = await cached<AreaThemeValuesInput>(valuesCache, `${sourceBase}/${rankingR2Key(rankingKey, 'values')}`);
            if (values) sources.set(rankingKey, { values, text: await itemText(rankingKey) });
          }),
        );
        chapterFacts = buildAreaThemeChapterFacts({ areaCode, plans, sources });
      }
      decision = decideAreaThemeCommentary({
        raw,
        themeKey,
        areaCode,
        themeTitle: catalog.title,
        metrics: fetched.flatMap(({ metric }) => (metric ? [metric] : [])),
        metricText: fetched.flatMap(({ text }) => text),
        chapterFacts,
      });
    }
    for (const warning of decision.audit.warnings) console.warn(`⚠️ ${label}: ${warning}`);
    if (decision.status === 'blocked') {
      console.warn(`⛔ ${label} は公開しない:\n  ${decision.audit.blockers.join('\n  ')}`);
      counts.blocked++;
      continue;
    }
    for (const [key, reasons] of Object.entries(decision.audit.chapterBlockers)) {
      console.warn(`⛔ ${label} の章 ${key} は公開しない:\n  ${reasons.join('\n  ')}`);
      counts.blockedChapters++;
    }
    counts.chapters += decision.content.chapters?.length ?? 0;
    const target = path.join(outputRoot, ...keyPath.split('/'));
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, JSON.stringify(decision.content), 'utf8');
    counts.written++;
  }
  console.log(JSON.stringify({ files: files.length, ...counts, outputRoot }));
}

// 直接実行時のみ main を走らせる (純粋な関数を import してテストできるようにするため)
if (process.argv[1]?.includes('generate-area-theme-commentary')) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
