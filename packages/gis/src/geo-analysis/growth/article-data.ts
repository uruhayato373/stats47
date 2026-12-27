/**
 * 記事の図と事実の一覧を、主記事の検算済みの集計 (evidence/{prefectures,municipalities}.csv) から作る部品 (記事ごとの指定は articles.ts)。
 * 地図の計算はしない。集計の列を選び、並べ、数えるだけ。読んだ集計の SHA-256 を source.json に残す。
 */
import fs from 'node:fs';
import path from 'node:path';

import { PREFECTURE_COUNT, prefectureAreaCodeOf } from '@stats47/area';
import { parse } from 'csv-parse/sync';

import { PREFS, ensure, sha256 } from './common';

const OUTBOX = path.resolve(__dirname, '../../../../../contents/blog');
export type Row = Record<string, string>;
export const num = (r: Row, column: string) => {
  ensure(column in r, `列が無い: ${column}`);
  return r[column] === '' ? NaN : Number(r[column]);
};

/** 主記事の集計 1 組。検算が PASS でない集計は読まない。 */
export function openEvidence(from: string, outbox = OUTBOX) {
  const dir = path.join(outbox, from, 'data/evidence');
  const conservation = JSON.parse(fs.readFileSync(path.join(dir, 'conservation.json'), 'utf8')) as { status: string };
  ensure(conservation.status === 'PASS', `${from}: 検算が PASS でない`);
  const read = (file: string) => {
    const body = fs.readFileSync(path.join(dir, file), 'utf8');
    return { rows: parse(body, { columns: true }) as Row[], sha: sha256(body), file };
  };
  const [prefectures, cities] = [read('prefectures.csv'), read('municipalities.csv')];
  ensure(prefectures.rows.length === PREFECTURE_COUNT, `${from}: 47 県がそろわない`);
  return {
    from,
    prefectures,
    /** 主記事の evidence にあるほかの表 (学校の一覧など)。 */
    table: read,
    /** 順位に並べる市区町村だけ (政令指定都市の行政区と、順位から外した市区町村を除く)。 */
    cities: { ...cities, rows: cities.rows.filter((r) => r.municipality === '1' && r.excluded === '') },
    summary: JSON.parse(fs.readFileSync(path.join(dir, 'summary.json'), 'utf8')) as Record<string, unknown>,
  };
}
export type Evidence = ReturnType<typeof openEvidence>;

export interface Item { areaCode?: string; areaName: string; value: number }
export interface Figure { name: string; label: string; year: string; subtitle: string; unit: string; formula: string; scheme?: string; map?: boolean; items: Item[]; source: { file: string; sha: string } }
export interface Fact { label: string; value: number; unit: string }

const ranked = (items: Item[]) => {
  const sorted = [...items].sort((a, b) => b.value - a.value || (a.areaCode ?? '').localeCompare(b.areaCode ?? ''));
  return sorted.map((item) => ({ ...item, rank: sorted.findIndex((o) => o.value === item.value) + 1 }));
};
/** 県の列をそのまま 47 県に並べる。 */
export const byPrefecture = (e: Evidence, column: string, test: (r: Row) => boolean = () => true): Item[] =>
  e.prefectures.rows.filter(test).map((r) => ({ areaCode: prefectureAreaCodeOf(r.pref!), areaName: r.prefName!, value: num(r, column) }));
/** 県ごとに、条件に合う市区町村を数える。 */
export const countCities = (e: Evidence, test: (r: Row) => boolean): Item[] =>
  PREFS.map((p) => ({ areaCode: p.areaCode, areaName: p.name, value: e.cities.rows.filter((r) => r.code!.startsWith(p.code) && test(r)).length }));
/** 条件に合う市区町村を、列の大きい順に n 件。 */
export const topCities = (e: Evidence, column: string, n: number, test: (r: Row) => boolean = () => true): Item[] =>
  ranked(e.cities.rows.filter(test).map((r) => ({ areaCode: r.code!, areaName: r.name!.replace(/ /g, ''), value: num(r, column) }))).slice(0, n).map(({ rank: _rank, ...item }) => item);

/** 図 1 枚 (棒と、47 県そろうときはタイル地図) と出典。 */
export function writeFigure(slug: string, from: string, figure: Figure, outbox = OUTBOX) {
  const dir = path.join(outbox, slug, 'data');
  fs.mkdirSync(dir, { recursive: true });
  const json = (file: string, value: unknown) => fs.writeFileSync(path.join(dir, file), `${JSON.stringify(value, null, 2)}\n`);
  ensure(figure.items.every((i) => Number.isFinite(i.value)), `${slug}/${figure.name}: 数でない値`);
  const data = ranked(figure.items);
  const source = {
    kind: 'derived',
    surveyScope: 'not-applicable',
    surveyScopeReason: `${figure.formula} 統計調査の集計表ではなく、国土数値情報を重ねた独自の派生値。`,
    source: `script:packages/gis/src/geo-analysis/growth/article-data.ts (${slug})`,
    inputs: `contents/blog/${from}/data/evidence/${figure.source.file}`,
    inputSha256: figure.source.sha,
    derived: figure.formula,
  };
  const { label, year, unit, subtitle } = figure;
  if (figure.map) {
    ensure(data.length === PREFECTURE_COUNT, `${figure.name}: 地図は 47 県`);
    json(`${figure.name}-tile-grid.json`, { title: label, subtitle, unit, scheme: figure.scheme ?? 'Oranges', legendLabels: ['低い', '高い'], data });
    json(`${figure.name}-tile-grid.source.json`, source);
  }
  json(`${figure.name}-ranking.json`, { label, year, subtitle, unit, data });
  json(`${figure.name}-ranking.source.json`, source);
}
/** 図にしない数 (全国の値・件数・線を変えた値)。本文に書いてよい数はここと図にある数だけ。 */
export function writeFacts(slug: string, title: string, facts: Fact[], outbox = OUTBOX) {
  ensure(facts.every((f) => Number.isFinite(f.value)), `${slug}: 事実に数でない値`);
  fs.writeFileSync(path.join(outbox, slug, 'data/facts.json'), `${JSON.stringify({ title, data: facts }, null, 2)}\n`);
}
