import { hasBrokenArea, hasBrokenLine } from '@stats47/gis/mlit-ksj/geometry';
import { feature } from 'topojson-client';

import { sampleGeoSourceFeatures } from './geo-source-sampling';

import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { Topology, GeometryObject } from 'topojson-specification';

type Bounds = [number, number, number, number];
let maxVisible = 3000;
let excluded = 0;
let records: { feature: Feature; bounds: Bounds }[] = [];
const scope = self as unknown as {
  onmessage: ((event: MessageEvent) => void) | null;
  postMessage: (message: unknown) => void;
};
function geometryBounds(geometry: Geometry): Bounds {
  const result: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
  function coordinates(value: unknown) {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === 'number' && typeof value[1] === 'number') {
      if (
        !Number.isFinite(value[0]) ||
        !Number.isFinite(value[1]) ||
        Math.abs(value[0]) > 180 ||
        Math.abs(value[1]) > 90
      )
        throw Error('緯度経度として扱えない座標が含まれています。');
      result[0] = Math.min(result[0], value[0]);
      result[1] = Math.min(result[1], value[1]);
      result[2] = Math.max(result[2], value[0]);
      result[3] = Math.max(result[3], value[1]);
    } else value.forEach(coordinates);
  }
  function visit(g: Geometry) {
    if (g.type === 'GeometryCollection') g.geometries.forEach(visit);
    else coordinates(g.coordinates);
  }
  visit(geometry);
  return result;
}
async function loadFeatures(url: string): Promise<Feature[]> {
  // Older deployments could cache a truncated 200 response for a day.
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw Error('地図データを読み込めませんでした。');
  let buffer = await response.arrayBuffer();
  const signature = new Uint8Array(
    buffer,
    0,
    Math.min(2, buffer.byteLength)
  );
  if (signature[0] === 31 && signature[1] === 139)
    buffer = await new Response(
      new Blob([buffer])
        .stream()
        .pipeThrough(new DecompressionStream('gzip'))
    ).arrayBuffer();
  const value = JSON.parse(new TextDecoder().decode(buffer));
  let features: Feature[] = [];
  if (value?.type === 'Topology' && value.objects && value.arcs) {
    for (const object of Object.values(value.objects)) {
      const converted = feature(
        value as Topology,
        object as GeometryObject
      );
      for (const current of converted.type === 'FeatureCollection'
        ? converted.features
        : [converted])
        features.push(current);
    }
  } else if (
    value?.type === 'FeatureCollection' &&
    Array.isArray(value.features)
  )
    features = value.features;
  else throw Error('対応していない地図データ形式です。');
  return features;
}
scope.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      if (data.maxVisible) maxVisible = data.maxVisible;
      const features = (
        await Promise.all((data.urls as string[]).map(loadFeatures))
      ).flat();
      const subset = data.cityField
        ? features.filter(f => String(f.properties?.[data.cityField]) === '13201')
        : features;
      records = subset
        .filter((f) => f.geometry && !hasBrokenArea(f.geometry) && !hasBrokenLine(f.geometry))
        .map((f) => ({ feature: f, bounds: geometryBounds(f.geometry) }))
        .filter((r) => r.bounds.every(Number.isFinite));
      excluded = subset.length - records.length;
      if (!records.length)
        throw Error(excluded ? '形状を確認できないため地図を表示できません。原典をご確認ください。' : 'この配布区画には表示できる地物がありません。');
      const bounds: Bounds = [Infinity, Infinity, -Infinity, -Infinity];
      for (const record of records) {
        bounds[0] = Math.min(bounds[0], record.bounds[0]);
        bounds[1] = Math.min(bounds[1], record.bounds[1]);
        bounds[2] = Math.max(bounds[2], record.bounds[2]);
        bounds[3] = Math.max(bounds[3], record.bounds[3]);
      }
      scope.postMessage({ type: 'ready', bounds, total: records.length });
    } else if (data.type === 'view') {
      const [w, s, e, n] = data.bounds as Bounds;
      const { matched, selected } = sampleGeoSourceFeatures(
        records,
        (record) =>
          record.bounds[0] <= e &&
          record.bounds[2] >= w &&
          record.bounds[1] <= n &&
          record.bounds[3] >= s,
        maxVisible
      );
      scope.postMessage({
        type: 'view',
        collection: {
          type: 'FeatureCollection',
          features: selected.map((record) => record.feature),
        } satisfies FeatureCollection,
        matched,
        excluded,
        total: records.length,
      });
    }
  } catch (error) {
    scope.postMessage({
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : '地図の読み込みに失敗しました。',
    });
  }
};
