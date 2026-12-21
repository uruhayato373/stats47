/** 公式ZIP → 画面用のGeoJSONまたはTopoJSON。旧図形から形を推測せず、同じ地物・属性であることだけを照合する。 */
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';
import { topology } from 'topojson-server';
import { feature } from 'topojson-client';
import {
  assertR2WriteAllowed,
  createS3ImageObjectStoreFromEnv,
} from '@stats47/r2-storage/tooling';
import { SITE } from '@stats47/types';
import { GEO_SOURCE_PAGES } from '../../../../data-configs/src/geo/source-pages';
import { GIS_DATASETS_BY_ID, getKsjLicensePolicy } from '../catalog';
import {
  parseKsjGeoJsonText,
  partitionByLimits,
  transformTokyoDatumGeometry,
} from '../converter';
import { extractGeoJson } from '../downloader';
import { hasBrokenArea } from '../geometry';
import { getCodeConfig } from '../registry';
import { streamGeoJsonFeatureBatches } from '../stream-geojson';
import { downloadSourceArchive } from './rebuild-source-page-data';
import type { Feature, Geometry } from 'geojson';
import type { Topology } from 'topojson-specification';

type Archive = { archive: string; sha256: string; files: string[] };
const { values } = parseArgs({
  options: {
    dir: { type: 'string' },
    apply: { type: 'boolean' },
    id: { type: 'string' },
  },
});
if (!values.dir)
  throw Error('指定した作業ディレクトリにのみ出力します。--dir が必要です');
const root = values.dir;
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const decode = (bytes: Buffer) =>
  bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes;
async function* batches(id: string, zip: string) {
  const config = getCodeConfig(id);
  const files = await extractGeoJson(
    zip,
    config?.geojsonDirInZip ?? '',
    config?.shapefileEncoding
  );
  if (id === 'N03') {
    const pref = files.find((f) => f.endsWith('_prefecture.geojson'));
    if (!pref) throw Error('都道府県境界なし');
    const features = [];
    for await (const group of streamGeoJsonFeatureBatches(pref, {
      maxBytes: 16000000,
      maxFeatures: 2000,
    })) {
      features.push(...group.filter((f) => f.properties?.N03_001 === '北海道'));
    }
    yield features;
    return;
  }
  const groups =
    id === 'A42'
      ? files.map((f) => [f])
      : partitionByLimits(files, (f) => statSync(f).size, {
          maxItems: 100,
          maxBytes: 25 * 1024 * 1024,
        });
  for (const group of groups) {
    if (group.length === 1 && statSync(group[0]).size >= 128 * 1024 * 1024) {
      yield* streamGeoJsonFeatureBatches(group[0], {
        maxFeatures: 20000,
        maxBytes: 24 * 1024 * 1024,
      });
    } else
      yield group.flatMap(
        (f) => parseKsjGeoJsonText(readFileSync(f, 'utf8')).features
      );
  }
}
async function readOld(key: string) {
  const local = join(root, 'old', key);
  if (existsSync(local)) return readFileSync(local);
  const response = await fetch(SITE.r2PublicBaseUrl + '/' + key, {
    signal: AbortSignal.timeout(120000),
  });
  if (!response.ok) throw Error(key + ' ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}
function checkPositions(value: unknown): void {
  if (!Array.isArray(value) || !value.length) throw Error('空の形状');
  if (typeof value[0] === 'number') {
    if (
      !Number.isFinite(value[0]) ||
      !Number.isFinite(value[1]) ||
      Math.abs(value[0]) > 180 ||
      Math.abs(value[1]) > 90
    )
      throw Error('座標が範囲外');
  } else value.forEach(checkPositions);
}
async function repair(id: string, version: string, entry: Archive) {
  if (!/^[a-zA-Z0-9_/-]+\.zip$/.test(entry.archive)) throw Error('配布URL不正');
  const zip = join(root, 'zips', basename(entry.archive));
  if (!existsSync(zip))
    await downloadSourceArchive(
      'https://nlftp.mlit.go.jp/ksj/gml/data/' + entry.archive,
      zip
    );
  if (sha(readFileSync(zip)) !== entry.sha256)
    throw Error('原典更新。再確認が必要です ' + entry.archive);
  const output = [];
  // 旧変換器と分割バイトが異なっても、同じ範囲を再現する。境界をまたいで全地物の順序と属性を検証。
  const stream = batches(id, zip);
  let pending: Feature[] = [];
  for (const file of entry.files) {
    if (
      !file ||
      !/^[a-zA-Z0-9_./-]+\.topojson$/.test(file) ||
      file.includes('..')
    )
      throw Error('対象外の区画');
    const key = 'gis/mlit-ksj/' + id + '/' + version + '/' + file;
    const current: Topology = JSON.parse(decode(await readOld(key)).toString());
    const objects = Object.values(current.objects);
    if (objects.length !== 1 || objects[0].type !== 'GeometryCollection')
      throw Error(key);
    const old = feature(current, objects[0]).features;
    while (pending.length < old.length) {
      const next = await stream.next();
      if (next.done) throw Error(key + ' 地物不足');
      pending = pending.concat(next.value as Feature[]);
    }
    const rows = pending.splice(0, old.length);
    if (!rows.length) throw Error(key + ' 空のファイル');
    let rings = 0,
      previouslyBroken = 0;
    const features = rows as Feature[];
    for (const [i, row] of features.entries()) {
      if (
        !isDeepStrictEqual(row.properties, old[i].properties) ||
        row.id !== old[i].id
      )
        throw Error(key + ' 属性/ID ' + i);
      if (entry.archive.includes('-tky_'))
        row.geometry = transformTokyoDatumGeometry(row.geometry) as Geometry;
      const g = row.geometry;
      if (!g || g.type === 'GeometryCollection' || hasBrokenArea(g))
        throw Error(key + ' 原典の形状 ' + i);
      checkPositions(g.coordinates);
      if (g.type === 'Polygon') rings += g.coordinates.length;
      if (g.type === 'MultiPolygon')
        for (const p of g.coordinates) rings += p.length;
      if (hasBrokenArea(old[i].geometry)) previouslyBroken++;
    }
    let bytes = Buffer.from(
      JSON.stringify({ type: 'FeatureCollection', features })
    );
    let compressed = gzipSync(bytes);
    // 大容量の区画は同一境界を共有する。点を間引かず、全ての外周・穴が残る精度だけを採用。
    if (compressed.length > 8_000_000) {
      for (const resolution of [1e6, 1e7, 1e8]) {
        const collection = { type: 'FeatureCollection' as const, features };
        const topo = topology({ areas: collection }, resolution);
        const areas = topo.objects.areas;
        if (
          areas.type !== 'GeometryCollection' ||
          areas.geometries.length !== features.length
        )
          throw Error(key);
        const valid = areas.geometries.every((part, i) => {
          const f = feature(topo, part);
          if (
            f.type !== 'Feature' ||
            f.id !== features[i].id ||
            !isDeepStrictEqual(f.properties, features[i].properties)
          )
            return false;
          const g = f.geometry,
            raw = features[i].geometry;
          if (hasBrokenArea(g) || g.type !== raw.type) return false;
          if (g.type === 'Polygon' && raw.type === 'Polygon')
            return g.coordinates.length === raw.coordinates.length;
          if (g.type === 'MultiPolygon' && raw.type === 'MultiPolygon')
            return (
              g.coordinates.length === raw.coordinates.length &&
              g.coordinates.every(
                (p, j) => p.length === raw.coordinates[j].length
              )
            );
          return false;
        });
        if (!valid) continue;
        bytes = Buffer.from(JSON.stringify(topo));
        compressed = gzipSync(bytes);
        break;
      }
    }
    const hash = sha(bytes);
    if (!gunzipSync(compressed).equals(bytes)) throw Error('圧縮照合失敗');
    writeFileSync(join(root, 'out', hash + '.geojson'), compressed);
    output.push({
      file,
      hash,
      bytes: compressed.length,
      features: rows.length,
      rings,
      previouslyBroken,
    });
  }
  if (pending.length || !(await stream.next()).done)
    throw Error('未処理地物あり ' + entry.archive);
  return output;
}
async function main() {
  mkdirSync(join(root, 'out'), { recursive: true });
  const plan = GEO_SOURCE_PAGES.filter((p) => p.rollout.repairs);
  assertR2WriteAllowed({ op: 'Geo display files', dryRun: !values.apply });
  const store = values.apply ? createS3ImageObjectStoreFromEnv() : null;
  if (values.apply && !store) throw Error('R2 store unavailable');
  let completed = 0;
  for (const page of plan) {
    const id = page.dataId;
    const entries = page.rollout.repairs!;
    if (page.rollout.delivery === 'hold') {
      console.log('HOLD', id);
      continue;
    }
    if (values.id && values.id !== id) continue;
    const meta = GIS_DATASETS_BY_ID.get(id);
    if (
      !meta ||
      page.version !== meta.latestVersion ||
      page.rollout.repairVersion !== page.version ||
      (page.rollout.reviewedVersion &&
        page.rollout.reviewedVersion !== page.version) ||
      page.rollout.geometry !== 'repair' ||
      getKsjLicensePolicy(meta.license).sourcePublication !==
        'public-r2-eligible'
    )
      throw Error('対象外 ' + id);
    for (const entry of entries) {
      try {
        const files = await repair(id, page.version, {
          ...entry,
          files: entry.files.map((f) => f.file),
        });
        if (
          files.some(
            (f, i) =>
              f.hash !== entry.files[i].hash || f.file !== entry.files[i].file
          )
        )
          throw Error('確認済みの形状と一致しません ' + id);
        if (store) {
          for (const f of files) {
            const key = 'app/geo/datasets/' + id + '/areas/' + f.hash + '.bin';
            const body = readFileSync(join(root, 'out', f.hash + '.geojson'));
            if (!(await store.head(key))) {
              await store.put({
                key,
                body,
                ifNoneMatch: '*',
                contentType: 'application/octet-stream',
                cacheControl: 'public, max-age=31536000, immutable',
                metadata: {
                  source: entry.sha256,
                  sha256: f.hash,
                  version: page.version,
                },
              });
            }
            const readback = await store.get(key);
            if (!readback || sha(gunzipSync(readback.body)) !== f.hash)
              throw Error('R2 readback ' + key);
          }
        }
        console.log('OK', id, entry.archive, files.length);
        writeFileSync(
          join(root, 'out', entry.sha256 + '.json'),
          JSON.stringify(files)
        );
        completed++;
      } catch (e) {
        console.error('FAIL', id, entry.archive, e);
        process.exitCode = 1;
      }
    }
  }
  if (!completed) throw Error('対象なし');
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
