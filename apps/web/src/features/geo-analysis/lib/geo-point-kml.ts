import { hasBrokenLine } from '@stats47/gis/mlit-ksj/geometry';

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

/** 台帳で確認した形と違う地物、異なる2点のない線は書かない。 */
function placemarkShape(shape: PointExport['shape'], geometry: Geometry) {
  if (shape === 'point' && geometry.type === 'Point') return `<Point><coordinates>${coordinate(geometry.coordinates)}</coordinates></Point>`;
  if (shape === 'line' && (geometry.type === 'LineString' || geometry.type === 'MultiLineString')) {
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
  const credit = `国土交通省「国土数値情報（${config.name}）」${config.period} ${config.source} CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ stats47が表示範囲・属性を抽出しKMLに変換。${excluded ? `この区画で形状を確認できない${excluded}件は含みません。` : ''}`;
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
