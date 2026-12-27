#!/usr/bin/env node
/**
 * 国土数値情報を重ねた指標 (packages/gis/src/geo-analysis/growth/) の県・市区町村の値を、観測値の形 (values.json / cities.json) にする。
 * 計算と検算は growth 側が持ち、ここは検算を通った evidence/metric-values.json を読むだけ (定義を 2 か所に置かない)。
 * 読む先は手元の原稿 (contents/blog/<slug>)。公開して原稿が消えたあとは、公開 R2 の同じ記事の data/evidence から読む。
 *
 * 手元: node --import tsx packages/ops/src/data/ingest-geo-growth-metrics.mjs [--write-local] --out <report>
 * CI:   external-metric-ingest.yml (ingest: geo-growth-metrics)。このスクリプトは R2 に書かない。
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

import { PREFECTURES, to2DigitPrefCode } from '../../../area/mirror/prefectures.cjs';
import { R2_PUBLIC_ORIGIN, statsR2Key } from '../../../r2-storage/mirror/r2-keys.mjs';
import { ROOT, sha256, writeJson } from '../open-data/lib/contracts.mjs';
import { assignRanks } from '../open-data/ingest-local-finance-years.mjs';
import { resolveMetricRecipe, resolveMetricYearFormat, yearNameFor } from './lib/stats-values-writer.mjs';

/** 指標 → 値を持つ記事。flood-zone-population-share の県の値は ingest-flood-zone-population.mjs が持つ。 */
export const SOURCES = [
  { metricKey: 'large-hospital-over-10km-population-share', slug: 'geo-large-hospital-distance-prefectures' },
  { metricKey: 'high-school-over-5km-teen-share', slug: 'geo-high-school-distance-prefectures' },
  { metricKey: 'airport-over-50km-population-share', slug: 'geo-airport-distance-prefectures' },
  { metricKey: 'large-embankment-population-share', slug: 'geo-embankment-population-prefectures' },
  { metricKey: 'elementary-school-population-halving-share', slug: 'geo-halving-area-elementary-schools' },
  { metricKey: 'nearest-large-hospital-outside-prefecture-share', slug: 'geo-nearest-hospital-outside-prefecture' },
  { metricKey: 'shinkansen-station-over-30km-population-share', slug: 'geo-shinkansen-distance-prefectures' },
  { metricKey: 'special-needs-school-over-10km-child-share', slug: 'geo-special-needs-school-distance-prefectures' },
  { metricKey: 'prefectural-capital-over-50km-population-share', slug: 'geo-prefectural-capital-distance' },
  { metricKey: 'railway-station-over-5km-population-share', slug: 'geo-railway-station-distance-prefectures' },
  { metricKey: 'sloping-land-population-share', slug: 'geo-sloping-land-population' },
  { metricKey: 'high-elevation-population-share', slug: 'geo-high-elevation-population' },
  { metricKey: 'population-weighted-density', slug: 'geo-population-weighted-density' },
  { metricKey: 'railway-station-group-count', slug: 'geo-municipalities-without-railway-station' },
  { metricKey: 'uninhabited-land-share', slug: 'geo-uninhabited-land-prefectures' },
  { metricKey: 'railway-station-population-halving-share', slug: 'geo-railway-station-area-2050' },
  { metricKey: 'rising-residential-land-point-share', slug: 'geo-rising-residential-land' },
  { metricKey: 'residential-land-price-index-since-1991', slug: 'geo-land-price-since-1991', prefectureOnly: true },
  { metricKey: 'flood-zone-population-share', slug: 'geo-flood-zone-population-municipalities', cityOnly: true },
];
const MIN_CITIES = 500;

/** 検算が PASS の版だけを受け取り、県 (47) と市区町村の観測値を作る。値の範囲・重複・名前の無いコードがあれば書かない。 */
export function buildPayloads({ source, values, conservation, cityNames, recipe, yearFormat, generatedAt }) {
  const { metricKey, cityOnly = false, prefectureOnly = false } = source;
  assert.equal(conservation?.status, 'PASS', `${metricKey}: 検算が PASS でない`);
  assert.equal(conservation.passed, conservation.total, `${metricKey}: 検算に落ちた項目がある`);
  assert.equal(values?.metricKey, metricKey, `${metricKey}: 別の指標の値`);
  // 割合でない指標は、計算の側が単位を書く。
  const { year, unit = '%' } = values;
  assert.match(year, /^\d{4}$/, `${metricKey}: 年が 4 桁でない`);
  const prefectureNames = new Map(PREFECTURES.map((p) => [p.prefCode, p.prefName]));
  const build = (entityKind, rows, names) => {
    assert.equal(new Set(rows.map((r) => r.areaCode)).size, rows.length, `${metricKey}: 地域の重複`);
    const ranked = assignRanks(rows.map(({ areaCode, value }) => {
      assert.ok(names.has(areaCode), `${metricKey}: 名前の無い地域 ${areaCode}`);
      assert.ok(Number.isFinite(value) && value >= 0 && (unit !== '%' || value <= 100), `${metricKey}: ${areaCode} の値 ${value} が割合でない`);
      return { areaCode, areaName: names.get(areaCode), yearCode: year, yearName: yearNameFor(yearFormat)(year), value, unit, rank: null,
        ...(entityKind === 'city' ? { prefectureCode: to2DigitPrefCode(areaCode) } : {}) };
    }));
    return { metricKey, entityKind, rows: ranked, meta: { generatedAt, rowCount: ranked.length, areaCount: ranked.length, yearRange: [year, year], recipe } };
  };
  assert.equal(values.prefectures.length, 47, `${metricKey}: 47 県がそろわない`);
  if (prefectureOnly) assert.equal(values.cities.length, 0, `${metricKey}: 県だけの指標に市区町村の値がある`);
  else assert.ok(values.cities.length >= MIN_CITIES, `${metricKey}: 市区町村が ${values.cities.length} しかない`);
  return [
    ...(cityOnly ? [] : [build('prefecture', values.prefectures, prefectureNames)]),
    ...(prefectureOnly ? [] : [build('city', values.cities, cityNames)]),
  ];
}

export async function main(args = process.argv.slice(2)) {
  const { values: options } = parseArgs({ args, options: { 'write-local': { type: 'boolean', default: false }, out: { type: 'string' } } });
  const { buildMunicipalityEntityPolicy, listPublishableMunicipalities } = await import('@stats47/area');
  const cityNames = new Map(listPublishableMunicipalities(buildMunicipalityEntityPolicy()).map((city) => [city.code, city.name]));
  const origin = process.env.R2_PUBLIC_FETCH_URL ?? R2_PUBLIC_ORIGIN;
  const read = async (slug, name) => {
    const local = path.join(ROOT, 'contents/blog', slug, 'data/evidence', name);
    if (fs.existsSync(local)) return JSON.parse(fs.readFileSync(local, 'utf8'));
    const url = `${origin}/app/blog/${slug}/data/evidence/${name}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
    assert.ok(response.ok, `HTTP ${response.status}: ${url}`);
    return response.json();
  };
  const generatedAt = new Date().toISOString();
  const files = [];
  for (const source of SOURCES) {
    const [values, conservation] = [await read(source.slug, 'metric-values.json'), await read(source.slug, 'conservation.json')];
    const payloads = buildPayloads({ source, values, conservation, cityNames, generatedAt,
      recipe: resolveMetricRecipe(source.metricKey), yearFormat: resolveMetricYearFormat(source.metricKey) });
    for (const payload of payloads) {
      const key = statsR2Key(source.metricKey, payload.entityKind);
      const content = `${JSON.stringify(payload, null, 2)}\n`;
      if (options['write-local']) {
        fs.mkdirSync(path.dirname(path.join(ROOT, '.local/r2', key)), { recursive: true });
        fs.writeFileSync(path.join(ROOT, '.local/r2', key), content);
      }
      files.push({ key, sha256: sha256(content), rows: payload.rows.length,
        ...(payload.entityKind === 'city' ? { preservedNullRows: 0, cityCountsByYear: { [values.year]: payload.rows.length } } : {}) });
    }
  }
  const report = { status: 'PASS', generatedAt, localStaged: options['write-local'], metrics: files.length, files };
  if (options.out) writeJson(path.resolve(ROOT, options.out), report);
  console.log(JSON.stringify(report, null, 1));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error); process.exitCode = 1; });
}
