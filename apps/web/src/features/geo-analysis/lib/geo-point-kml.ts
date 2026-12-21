import { hasBrokenArea, hasBrokenLine } from '@stats47/gis/mlit-ksj/geometry';

import { formatGeoSourceProperty, visibleGeoSourceFields } from './geo-source-properties';

import type { PointExport } from './geo-source-publication';
import type { GeoSourceField } from '@stats47/data-configs/geo';
import type { Feature, Geometry, Position } from 'geojson';

function xml(text: string) {
  return Array.from(text, c => (c.codePointAt(0) ?? 0) < 32 && c !== '\n' ? ' ' : c)
    .join('').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export function pointExportIssue(matched: number, received: number, selected: number) {
  if (matched !== received || selected > 1500) return '地図を拡大し、対象を1,500件以内に絞ってください。';
  return selected === 0 ? '範囲内に保存できる地物がありません。' : '';
}

function coordinate([x, y]: Position) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 180 || Math.abs(y) > 90) throw Error('座標が不正です。');
  return x + ',' + y;
}

const ring = (r: Position[]) => `<LinearRing><coordinates>${r.map(coordinate).join(' ')}</coordinates></LinearRing>`;
const polygon = ([outer, ...holes]: Position[][]) =>
  `<Polygon><outerBoundaryIs>${ring(outer)}</outerBoundaryIs>${holes.map(h => `<innerBoundaryIs>${ring(h)}</innerBoundaryIs>`).join('')}</Polygon>`;
const shapeOf = (g: Geometry) => g.type === 'Point' ? 'point' : g.type === 'LineString' || g.type === 'MultiLineString' ? 'line' :
  g.type === 'Polygon' || g.type === 'MultiPolygon' ? 'area' : undefined;

/** 台帳で確認した形と違う地物、異なる2点のない線、面積のない面は書かない。混在は点と面を地物ごとの形で書く。 */
function placemarkShape(shape: PointExport['shape'], geometry: Geometry) {
  const actual = shapeOf(geometry);
  if (!actual || (shape !== actual && !(shape === 'mixed' && actual !== 'line'))) throw Error('地物の形を確認できません。');
  if (geometry.type === 'Point') return `<Point><coordinates>${coordinate(geometry.coordinates)}</coordinates></Point>`;
  if (geometry.type === 'Polygon' || geometry.type === 'MultiPolygon') {
    if (hasBrokenArea(geometry)) throw Error('形状を確認できない面を含みます。');
    const parts = (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).map(polygon);
    return parts.length === 1 ? parts[0] : `<MultiGeometry>${parts.join('')}</MultiGeometry>`;
  }
  if (geometry.type === 'LineString' || geometry.type === 'MultiLineString') {
    if (hasBrokenLine(geometry)) throw Error('形状を確認できない線を含みます。');
    const lines = geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates;
    const parts = lines.map(line => `<LineString><tessellate>1</tessellate><coordinates>${line.map(coordinate).join(' ')}</coordinates></LineString>`);
    return parts.length === 1 ? parts[0] : `<MultiGeometry>${parts.join('')}</MultiGeometry>`;
  }
  throw Error('地物の形を確認できません。');
}

/** 画面の抽出・凡例と同じ条件。点ごとの表は名称・説明だけにし、属性は説明内にまとめる。 */
export function buildPointKml(config: PointExport, fields: GeoSourceField[], points: Feature[], matched: number, received: number, excluded = 0) {
  const issue = pointExportIssue(matched, received, points.length);
  if (issue) throw Error(issue);
  const terms = config.terms === 'cc-by-4.0' ? 'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/' :
    '国土数値情報利用約款（商用可） https://nlftp.mlit.go.jp/ksj/other/agreement_02.html';
  const credit = `国土交通省「国土数値情報（${config.name}）」${config.period} ${config.source} ${terms} stats47が表示範囲・属性を抽出しKMLに変換。形は画面表示用のデータから書き出したもので、原典の精度を保証しません。${excluded ? `この区画で形状を確認できない${excluded}件は含みません。` : ''}`;
  const placemarks = points.map(({ geometry, properties }) => {
    if (!geometry || !properties) throw Error('地物の属性を確認できません。');
    const shape = placemarkShape(config.shape, geometry);
    const label = String(properties[config.nameField] ?? '').trim() || config.name;
    const lines = visibleGeoSourceFields(fields, properties).map(f => f.label + '　' + formatGeoSourceProperty(f, properties));
    return `<Placemark><name>${xml(label)}</name><description>${xml([...lines, credit].join('\n'))}</description>${shape}</Placemark>`;
  });
  const text = `<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${xml(config.name)}</name><description>${xml(credit)}</description>${placemarks.join('')}</Document></kml>`;
  if (new TextEncoder().encode(text).length > 4_000_000) throw Error('容量が4MBを超えます。地図をさらに拡大してください。');
  return text;
}
