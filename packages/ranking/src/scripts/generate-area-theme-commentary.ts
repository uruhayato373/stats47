#!/usr/bin/env tsx
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { THEME_CATALOGS, type ThemeCatalog } from '@stats47/data-configs/theme-catalog';
import { R2_PUBLIC_ORIGIN, rankingR2Key } from '@stats47/r2-storage/keys';

import {
  auditAreaThemeCommentary,
  areaThemeCommentaryKeyPath,
  buildAreaThemeFacts,
  parseAreaThemeCommentary,
  type AreaThemeCommentary,
  type AreaThemeCommentaryAudit,
  type AreaThemeMetricInput,
  type AreaThemeValuesInput,
} from '../area-theme/area-theme-commentary';

/**
 * 都道府県×テーマのページの解説 (AREA-THEME-COMMENTARY-01) を git の
 * data/areas/theme-commentary/<テーマ>/<県5桁>.json から読み、その回のランキングの配信値 (values.json) で
 * 監査して通ったものだけを <output-root>/app/areas/<県>/themes/<テーマ>/commentary.json へ書く。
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

/** 1 件の解説を、置き場 (テーマ・県) とその回の配信値で監査して公開するかを決める (I/O なし) */
export function decideAreaThemeCommentary(input: {
  raw: unknown;
  themeKey: string;
  areaCode: string;
  themeTitle: string;
  metrics: readonly AreaThemeMetricInput[];
  metricText: readonly string[];
}): AreaThemeCommentaryDecision {
  let content: AreaThemeCommentary;
  try {
    content = parseAreaThemeCommentary(input.raw);
  } catch (error) {
    return { status: 'blocked', audit: { blockers: [error instanceof Error ? error.message : String(error)], warnings: [] } };
  }
  const facts = buildAreaThemeFacts({
    themeKey: input.themeKey,
    themeTitle: input.themeTitle,
    areaCode: input.areaCode,
    metrics: input.metrics,
  });
  const audit = auditAreaThemeCommentary(content, facts, input.metricText);
  return audit.blockers.length > 0 ? { status: 'blocked', audit } : { status: 'written', content, audit };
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
  const cached = <T>(cache: Map<string, Promise<T | null>>, url: string) => {
    if (!cache.has(url)) cache.set(url, fetchJson<T>(url));
    return cache.get(url)!;
  };

  const counts = { written: 0, blocked: 0 };
  for (const { themeKey, areaCode, file } of files) {
    const label = `area-theme-commentary ${themeKey}/${areaCode}`;
    const catalog = THEME_CATALOGS[themeKey];
    let keyPath: string;
    try {
      keyPath = areaThemeCommentaryKeyPath(areaCode, themeKey);
    } catch (error) {
      console.warn(`⛔ ${label} は公開しない: ${error instanceof Error ? error.message : String(error)}`);
      counts.blocked++;
      continue;
    }
    if (!catalog) {
      console.warn(`⛔ ${label} は公開しない: テーマ ${themeKey} がカタログに無い`);
      counts.blocked++;
      continue;
    }
    const leads = themeCommentaryMetrics(catalog);
    const fetched = await Promise.all(
      leads.map(async ({ rankingKey, label: metricLabel }) => {
        const url = (kind: 'values' | 'item') => `${sourceBase}/${rankingR2Key(rankingKey, kind)}`;
        const [values, item] = await Promise.all([
          cached<AreaThemeValuesInput>(valuesCache, url('values')),
          cached<RankingItemFile>(itemCache, url('item')),
        ]);
        return { metric: values ? { label: metricLabel, values } : null, text: metricTextOf(item) };
      }),
    );
    const decision = decideAreaThemeCommentary({
      raw: JSON.parse(await readFile(file, 'utf8')) as unknown,
      themeKey,
      areaCode,
      themeTitle: catalog.title,
      metrics: fetched.flatMap(({ metric }) => (metric ? [metric] : [])),
      metricText: fetched.flatMap(({ text }) => text),
    });
    for (const warning of decision.audit.warnings) console.warn(`⚠️ ${label}: ${warning}`);
    if (decision.status === 'blocked') {
      console.warn(`⛔ ${label} は公開しない:\n  ${decision.audit.blockers.join('\n  ')}`);
      counts.blocked++;
      continue;
    }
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
