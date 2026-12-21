/** 原典GeoJSONと現行TopoJSONが同じ範囲か検査し、上書きせずに再変換を試す。 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual, parseArgs } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';
import { feature } from 'topojson-client';
import { findGeoSourcePage } from '../../../../data-configs/src/geo/source-pages';
import { GIS_DATASETS_BY_ID, getKsjLicensePolicy } from '../catalog';
import { parseKsjGeoJsonText, convertGeoJsonFeatureCollectionToTopoJson } from '../converter';
import { hasBrokenArea } from '../geometry';
import { getCodeConfig } from '../registry';

import type { Geometry } from 'geojson';
import type { Topology } from 'topojson-specification';

const { values } = parseArgs({options:{
  id: {type:'string'}, source:{type:'string'}, current:{type:'string'}, datum:{type:'string'},
}});
const {id,source,current,datum} = values;
if (!id || !source || !current || (datum !== 'jgd' && datum !== 'tokyo')) {
  throw Error('--id ID --source 原典.geojson --current 配信.topojson --datum jgd|tokyo');
}
const meta = GIS_DATASETS_BY_ID.get(id);
if (!meta || getKsjLicensePolicy(meta.license).sourcePublication !== 'public-r2-eligible' ||
    findGeoSourcePage(id,meta.latestVersion)?.rollout.geometry !== 'repair') throw Error('台帳の面修復対象外');
const decoded = (bytes: Buffer) => bytes[0] === 31 && bytes[1] === 139 ? gunzipSync(bytes) : bytes;
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
function areas(topology: Topology) {
  const objects = Object.values(topology.objects);
  if (objects.length !== 1 || objects[0].type !== 'GeometryCollection') throw Error('単一の地物集合が必要です');
  return feature(topology,objects[0]).features;
}
function rings(g: Geometry) {
  if (g.type === 'MultiPolygon') return g.coordinates.map(p=>p.length);
  if (g.type === 'Polygon') return [g.coordinates.length];
  throw Error('面以外の地物を含みます');
}
const input = readFileSync(source);
const stored = readFileSync(current);
const data = parseKsjGeoJsonText(decoded(input).toString('utf8'));
const before = areas(JSON.parse(decoded(stored).toString('utf8')));
const result = convertGeoJsonFeatureCollectionToTopoJson(data, id,
  getCodeConfig(id)?.simplifyOptions ?? (meta.geometryType === 'mesh'
    ? {quantize:10000, simplifyQuantile:0.02} : {quantize:100000, simplifyQuantile:0.01}),datum);
const after = areas(result.topology);
if (!data.features.length || before.length !== after.length || after.length !== data.features.length)
  throw Error('地物件数の不一致');
let ringCount = 0;
for(const [i, item] of after.entries()){
  const raw = data.features[i], existing = before[i];
  const shape = rings(raw.geometry as Geometry);
  if (existing.id !== item.id || ('id' in raw && raw.id !== item.id) ||
      !isDeepStrictEqual(existing.properties,item.properties) || !isDeepStrictEqual(raw.properties,item.properties) ||
      !isDeepStrictEqual(shape, rings(item.geometry)) || hasBrokenArea(item.geometry)) {
    throw Error(`${id} の地物${i}で識別子・属性・面・穴の不整合`);
  }
  ringCount += shape.reduce((a,b)=>a+b,0);
}
const candidate = gzipSync(JSON.stringify(result.topology));
console.log(JSON.stringify({id,version:meta.latestVersion,sourceUrl:meta.sourcePageUrl,
  features:after.length,rings:ringCount,invalidBefore:before.filter(f=>hasBrokenArea(f.geometry)).length,
  invalidAfter:0,sourceSha256:sha(input),currentSha256:sha(stored),gzipSha256:sha(candidate),
  gzipBytes:candidate.byteLength,publication:false},null,2));
