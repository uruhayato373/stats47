/**
 * 公式ZIP → 画面用のGeoJSONまたはTopoJSON。旧図形から形を推測せず、同じ地物・属性であることだけを照合する。
 *
 * - 既定: 台帳 (rollout.repairs) の区画を原典から作り直し、台帳のハッシュと一致するかを確かめる。--apply で R2 へ新規作成。
 * - --candidates --id <ID>: 台帳にまだ無い区画を R2 の一覧と公式 ZIP の対応から探し、原典照合を通ったものだけを
 *   <dir>/candidates/<ID>/ へ書く。R2 と台帳は変えない。昇格は promote-area-candidates.ts。
 */
import { createHash } from 'node:crypto';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';
import unzipper from 'unzipper';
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
import { parseBusRouteGml } from '../bus-route-gml';
import { extractGeoJson } from '../downloader';
import { hasBrokenArea, hasBrokenLine } from '../geometry';
import { discoverOfficialKsjArchives } from '../official-download-discovery';
import { PREF_NAME_BY_CODE } from '../prefecture-assign';
import { getPropertyMap } from '../property-map';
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
    candidates: { type: 'boolean' },
    part: { type: 'string' },
  },
});
if (!values.dir)
  throw Error('指定した作業ディレクトリにのみ出力します。--dir が必要です');
const root = values.dir;
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const decode = (bytes: Buffer) =>
  bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes;
const unzipped = new Map<string, Promise<string[]>>();
function sourceFiles(id: string, zip: string) {
  const config = getCodeConfig(id);
  let files = unzipped.get(zip);
  if (!files) {
    files = extractGeoJson(
      zip,
      config?.geojsonDirInZip ?? '',
      config?.shapefileEncoding
    );
    unzipped.set(zip, files);
  }
  return files;
}
/** N03 は全国の 2 ファイル (市区町村・都道府県) を、旧変換が県コード別に分けている。境界の種類と県を取り違えない。 */
const N03_FILE = /^(N03-\d{8}(?:_prefecture)?)\.(\d{2})\.topojson$/;
const splitDirs = new Map<string, Promise<string>>();
/** 全国ファイル (500MB) を県ごとに読み直さないよう、1 回だけ読んで県別に置く。順序は原典のまま。 */
function splitByPrefecture(source: string) {
  let dir = splitDirs.get(source);
  if (!dir) {
    dir = (async () => {
      const out = source.replace(/\.geojson$/, '-by-pref');
      rmSync(out, { recursive: true, force: true });
      mkdirSync(out);
      for await (const group of streamGeoJsonFeatureBatches(source, {
        maxBytes: 16000000,
        maxFeatures: 2000,
      }))
        for (const f of group)
          appendFileSync(
            join(out, String(f.properties?.N03_001) + '.ndjson'),
            JSON.stringify(f) + '\n'
          );
      return out;
    })();
    splitDirs.set(source, dir);
  }
  return dir;
}
/** 旧変換が文字コードを誤って読んだ地物の、文字化けした属性。旧ファイルとの照合だけに使い、配信しない。 */
const garbled = new WeakMap<Feature, Feature['properties']>();
/** 公式の GeoJSON が壊れている区画は、同じ版のシェープ形式 (Shift_JIS) を原典にする。旧ファイルは同じ ZIP を UTF-8 として読んだもの。 */
async function readShapefileArchive(zip: string) {
  const load = async (encoding: 'utf-8' | 'shift-jis') =>
    (await extractGeoJson(zip, '', encoding)).flatMap(
      (f) => parseKsjGeoJsonText(readFileSync(f, 'utf8')).features as Feature[]
    );
  const old = await load('utf-8');
  const features = await load('shift-jis');
  if (
    old.length !== features.length ||
    !features.every((f, i) => isDeepStrictEqual(f.geometry, old[i].geometry))
  )
    throw Error('文字コードで地物が変わります ' + zip);
  if (JSON.stringify(features).includes('\uFFFD'))
    throw Error('文字化けが残っています ' + zip);
  features.forEach((f, i) => garbled.set(f, old[i].properties));
  return features;
}
async function* batches(id: string, zip: string, file: string) {
  if (id === 'A31a' && zip.endsWith('_SHP.zip')) {
    yield await readShapefileArchive(zip);
    return;
  }
  if (id === 'N07') {
    const { files: entries } = await unzipper.Open.file(zip);
    const xml = entries.filter((f: { path: string }) => /(^|\/)N07-\d{2}_\d{2}\.xml$/.test(f.path));
    if (xml.length !== 1) throw Error('N07 の GML が 1 つに決まりません ' + zip);
    yield parseBusRouteGml((await xml[0].buffer()).toString('utf8'));
    return;
  }
  const files = await sourceFiles(id, zip);
  if (id === 'N03') {
    const [, stem, pref] = file.match(N03_FILE) ?? [];
    const source = files.find((f) => basename(f) === stem + '.geojson');
    const name = PREF_NAME_BY_CODE[pref];
    if (!source || !name) throw Error('N03 の境界の種類か県が不明 ' + file);
    const part = join(await splitByPrefecture(source), name + '.ndjson');
    if (!existsSync(part)) throw Error('N03 に県の地物なし ' + file);
    yield readFileSync(part, 'utf8')
      .trimEnd()
      .split('\n')
      .map((line) => JSON.parse(line) as Feature);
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
  const renames = Object.entries(getPropertyMap(id));
  let stream = batches(id, zip, entry.files[0]);
  let pending: Feature[] = [];
  for (const [fileIndex, file] of entry.files.entries()) {
    if (id === 'N03' && fileIndex) {
      if (pending.length || !(await stream.next()).done)
        throw Error('未処理地物あり ' + entry.files[fileIndex - 1]);
      stream = batches(id, zip, file);
    }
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
      if (renames.length && row.properties)
        for (const [from, to] of renames)
          if (from in row.properties) {
            row.properties[to] = row.properties[from];
            delete row.properties[from];
          }
      if (
        !isDeepStrictEqual(garbled.get(row) ?? row.properties, old[i].properties) ||
        row.id !== old[i].id
      )
        throw Error(key + ' 属性/ID ' + i);
      if (entry.archive.includes('-tky_'))
        row.geometry = transformTokyoDatumGeometry(row.geometry) as Geometry;
      const g = row.geometry;
      if (
        !g ||
        g.type === 'GeometryCollection' ||
        hasBrokenArea(g) ||
        hasBrokenLine(g)
      )
        throw Error(key + ' 原典の形状 ' + i);
      checkPositions(g.coordinates);
      if (g.type === 'Polygon') rings += g.coordinates.length;
      if (g.type === 'MultiPolygon')
        for (const p of g.coordinates) rings += p.length;
      if (hasBrokenArea(old[i].geometry) || hasBrokenLine(old[i].geometry))
        previouslyBroken++;
    }
    let bytes = Buffer.from(
      JSON.stringify({ type: 'FeatureCollection', features })
    );
    let compressed = gzipSync(bytes);
    // 大容量の区画は同一境界を共有する。点を間引かず、全ての外周・穴が残る精度だけを採用。
    // 測地系を変換した座標は浮動小数の末尾が CPU (arm64 / x64) で変わりうるため、大きさによらず格子へ量子化して同じバイトにする。
    if (compressed.length > 8_000_000 || entry.archive.includes('-tky_')) {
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
/** 台帳に無い区画と公式 ZIP の対応。R2 の一覧にある区画だけを対象にし、対応が決まらない区画は失敗として残す。 */
async function plannedArchives(id: string) {
  const meta = GIS_DATASETS_BY_ID.get(id);
  const page = GEO_SOURCE_PAGES.find((p) => p.dataId === id);
  if (!meta?.sourcePageUrl || !page || page.version !== meta.latestVersion)
    throw Error('対象外 ' + id);
  const version = page.version;
  const prefix = `gis/mlit-ksj/${id}/${version}/`;
  const item = JSON.parse(
    decode(await readOld(`app/geo/datasets/${id}/item.json`)).toString()
  ) as { version: string; assets: { key: string }[] };
  if (item.version !== version) throw Error('区画一覧の版が違います ' + id);
  const files = item.assets
    .map((a) => a.key)
    .filter((key) => key.startsWith(prefix) && key.endsWith('.topojson'))
    .map((key) => key.slice(prefix.length))
    .sort();
  const base = 'https://nlftp.mlit.go.jp/ksj/gml/data/';
  const archives = new Map<string, string[]>();
  const unmatched: string[] = [];
  const urls = new Map<string, string>();
  if (id !== 'mesh1000r6' && id !== 'N03' && id !== 'N07')
    for (const a of await discoverOfficialKsjArchives({
      dataId: id,
      sourcePageUrl: meta.sourcePageUrl,
    }))
      urls.set(a.scope, a.url.slice(base.length));
  // 配布ページに神奈川へのリンクだけが無い (2026-12-22 確認)。ZIP は同じ命名で公開されている。
  if (id === 'A17') urls.set('14', `A17/A17-${version}/A17-${version}_14_GML.zip`);
  // 福島県のその他の河川は GeoJSON 版の中身が壊れている (2026-12-22 確認)。同じ版のシェープ形式を使う。
  if (id === 'A31a') urls.set('07_20', `A31a/A31a-${version}/A31a-${version}_07_20_SHP.zip`);
  for (const file of files) {
    const scope = file.includes('/')
      ? file.slice(0, file.indexOf('/'))
      : file.replace(/\.topojson$/, '');
    const archive =
      id === 'mesh1000r6'
        ? `m1kr6/m1kr6-${version}/1km_mesh_2024_${scope}_GEOJSON.zip`
        : id === 'N07'
          ? `N07/N07-${version}/N07-${version}_${scope}_GML.zip`
          : id === 'N03'
            ? `N03/N03-2025/N03-${version}_GML.zip`
            : (urls.get(scope) ?? urls.get('national'));
    if (!archive) unmatched.push(file);
    else archives.set(archive, [...(archives.get(archive) ?? []), file]);
  }
  return { version, archives, unmatched };
}
async function candidates(id: string) {
  const { version, archives, unmatched } = await plannedArchives(id);
  const page = GEO_SOURCE_PAGES.find((p) => p.dataId === id)!;
  const known = new Set(
    page.rollout.repairs?.flatMap((a) => a.files.map((f) => f.file)) ?? []
  );
  const out = join(root, 'candidates', id);
  mkdirSync(out, { recursive: true });
  const failures = unmatched.map((file) => ({
    file,
    reason: '対応する公式ZIPなし',
  }));
  let ok = 0;
  for (const [archive, files] of archives) {
    // 分割区画は ZIP 全体で地物の過不足を確かめるため、1 つでも未照合なら ZIP 単位でやり直す。
    if (files.every((f) => known.has(f))) continue;
    const record = join(out, basename(archive, '.zip') + '.json');
    if (existsSync(record)) {
      ok += files.length;
      continue;
    }
    const zip = join(root, 'zips', basename(archive));
    try {
      if (!existsSync(zip))
        await downloadSourceArchive(
          'https://nlftp.mlit.go.jp/ksj/gml/data/' + archive,
          zip
        );
      const sha256 = sha(readFileSync(zip));
      const rows = await repair(id, version, { archive, sha256, files });
      writeFileSync(
        record,
        JSON.stringify({ dataId: id, version, archive, sha256, files: rows })
      );
      ok += rows.length;
      console.log('OK', id, archive, rows.length);
    } catch (e) {
      const reason = e instanceof Error ? e.message : String(e);
      for (const file of files) failures.push({ file, reason });
      console.error('FAIL', id, archive, reason);
      process.exitCode = 1;
    }
    unzipped.delete(zip);
    rmSync(zip.replace(/\.zip$/, ''), { recursive: true, force: true });
  }
  writeFileSync(join(out, 'failures.json'), JSON.stringify(failures, null, 1));
  console.log('CANDIDATES', id, 'ok', ok, 'failed', failures.length);
}
async function main() {
  mkdirSync(join(root, 'out'), { recursive: true });
  if (values.candidates) {
    if (!values.id || values.apply)
      throw Error('--candidates は --id が必要で、R2 へは書きません');
    return candidates(values.id);
  }
  const plan = GEO_SOURCE_PAGES.filter((p) => p.rollout.repairs);
  assertR2WriteAllowed({ op: 'Geo display files', dryRun: !values.apply });
  // --part 2/4: 公式ZIPが多い種類を CI の並列ジョブへ分ける。ZIP 単位なので地物の過不足の照合は変わらない。
  const [, part, parts] = /^([1-9])\/([1-9])$/.exec(values.part ?? '1/1') ?? [];
  if (!part || Number(part) > Number(parts) || (values.part && !values.id))
    throw Error('--part は 1/4 の形で、--id と一緒に指定します');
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
    for (const [index, entry] of entries.entries()) {
      if (index % Number(parts) !== Number(part) - 1) continue;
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
          throw Error(
            '確認済みの形状と一致しません ' +
              id +
              ' ' +
              JSON.stringify(files.map(({ file, hash }) => ({ file, hash })))
          );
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
      // CI のディスクに全区画の原典を溜めない。照合が済んだ ZIP の展開先だけを消す。
      const zip = join(root, 'zips', basename(entry.archive));
      unzipped.delete(zip);
      rmSync(zip.replace(/\.zip$/, ''), { recursive: true, force: true });
    }
  }
  if (!completed) throw Error('対象なし');
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
