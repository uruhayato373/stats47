import { PREFECTURE_LIST_2DIGIT } from '@stats47/area';

import type { GeoSourceItem } from './geo-source-catalog';

/** 配布ファイルの名前だけでは中身が分からないものの、読者向けの名前 */
const NAMED_FILES: Readonly<Record<string, string>> = {
  'A03-03_SYUTO-g_ThreeMajorMetroPlanArea': '首都圏',
  'A03-03_CHUBU-g_ThreeMajorMetroPlanArea': '中部圏',
  'A03-03_KINKI-g_ThreeMajorMetroPlanArea': '近畿圏',
  'A42-18_Preservation_Area_of_Historic_Landscape': '歴史的風土保存区域',
  'A42-18_Spacial_Preservation_Area_of_Historic_Landscape': '歴史的風土特別保存地区',
  'C28-07-g_Airport': '空港の範囲',
  'C28-07-g_AirportReferencePoint': '空港の標点',
  'C28-07-g_SurveyContent': '空港の調査内容',
  'C28-07-g_TerminalBuilding': '空港のターミナルビル',
  'N02-25_RailroadSection': '鉄道の路線',
  'N02-25_Station': '駅',
};

/** 洪水浸水想定区域 (A31a) の配布単位。番号の意味は公式の配布ページの表記 (2026-12-22 確認) */
const FLOOD_MANAGERS: Readonly<Record<string, string>> = {
  '81': '北海道開発局',
  '82': '東北地方整備局',
  '83': '関東地方整備局',
  '84': '北陸地方整備局',
  '85': '中部地方整備局',
  '86': '近畿地方整備局',
  '87': '中国地方整備局',
  '88': '四国地方整備局',
  '89': '九州地方整備局',
};
const FLOOD_RIVERS: Readonly<Record<string, string>> = {
  '10': '洪水予報河川・水位周知河川',
  '20': 'その他の河川',
};

/** 配布ファイルの置き場 (`13/data-001.topojson` など) から、区画の読める名前を作る */
export function readableGeoSourceAssetLabel(suffix: string): string {
  const stem = suffix.replace(/\.(?:topojson|geojson)$/, '');
  const named = NAMED_FILES[stem.split('/').at(-1) ?? ''];
  if (named) return named;
  const [, place, part] = /^(.*?)(?:\/data)?(?:-(\d{3}))?$/.exec(stem) ?? [];
  const split = part ? `・分割${Number(part)}` : '';
  if (place === 'national') return `全国${split}`;
  const mesh = /^(\d{4})(?:-jgd(?:2011)?)?$/.exec(place ?? '')?.[1];
  if (mesh) return `1次メッシュ ${mesh}${split}`;
  const prefectureName = (code?: string) =>
    PREFECTURE_LIST_2DIGIT.find((prefecture) => prefecture.code === code)?.name;
  const medical = /^A38-20_([123])\.(\d{2})$/.exec(place ?? '');
  if (medical) {
    const name = prefectureName(medical[2]);
    if (name) return `${name}・${['一次', '二次', '三次'][Number(medical[1]) - 1]}医療圏`;
  }
  const boundary = /^N03-\d{8}(_prefecture)?\.(\d{2})$/.exec(place ?? '');
  if (boundary) {
    const name = prefectureName(boundary[2]);
    if (name) return `${name}・${boundary[1] ? '都道府県の境界' : '市区町村の境界'}`;
  }
  const flood = /^(\d{2})_(10|20)$/.exec(place ?? '');
  if (flood) {
    const name = FLOOD_MANAGERS[flood[1]] ?? prefectureName(flood[1]);
    if (name) return `${name}・${FLOOD_RIVERS[flood[2]]}${split}`;
  }
  const name = prefectureName(/^\d{2}$/.exec(place ?? '')?.[0]);
  return name ? `${name}${split}` : `配布区画 ${place}${split}`;
}

/** ファイル名がそのまま入った区画名だけを読める名前に直す。生成時に付けた名前 (洪水の表示分割など) は変えない */
export function withReadableGeoSourceLabels(item: GeoSourceItem): GeoSourceItem {
  const prefix = `gis/mlit-ksj/${item.dataId}/${item.version}/`;
  return {
    ...item,
    assets: item.assets.map((asset) =>
      /\.(?:topojson|geojson)$/.test(asset.label)
        ? { ...asset, label: readableGeoSourceAssetLabel(asset.key.slice(prefix.length)) }
        : asset
    ),
  };
}
