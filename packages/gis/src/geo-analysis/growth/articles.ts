/**
 * 地図データと人口を重ねた記事 25 本の、図と事実の指定。主な指標の計算がすべて PASS したあとに実行する。
 *   node --import tsx packages/gis/src/geo-analysis/growth/articles.ts [slug …]
 */
import { prefectureAreaCodeOf } from '@stats47/area';

import { byPrefecture, countCities, num, openEvidence, topCities, writeFacts, writeFigure, type Evidence, type Fact, type Figure, type Item, type Row } from './article-data';

const HOSPITAL = 'geo-large-hospital-distance-prefectures';
const SCHOOL = 'geo-high-school-distance-prefectures';
const AIRPORT = 'geo-airport-distance-prefectures';
const FLOOD = 'geo-flood-zone-population-municipalities';
const FILL = 'geo-embankment-population-prefectures';
const HALF = 'geo-halving-area-elementary-schools';

interface Article { slug: string; from: string; facts: (e: Evidence) => Fact[]; figures: (e: Evidence) => (Omit<Figure, 'source'> & { table?: 'prefectures' | 'cities' })[] }

const national = (e: Evidence) => e.summary.national as Record<string, number>;
const all = (column: string) => (r: Row) => num(r, column) === 100;
const sum = (items: Item[]) => items.reduce((s, i) => s + i.value, 0);
const diff = (e: Evidence, a: string, b: string): Item[] => byPrefecture(e, a).map((item, i) => ({ ...item, value: Math.round((item.value - byPrefecture(e, b)[i]!.value) * 10) / 10 }));
const people = (label: string, value: number): Fact => ({ label, value, unit: '人' });
const share = (label: string, value: number): Fact => ({ label, value, unit: '%' });
const count = (label: string, value: number, unit: string): Fact => ({ label, value, unit });
/** 比べる市区町村の数 (順位から外したものを除く)。 */
const compared = (e: Evidence) => count('比べた市区町村の数', e.cities.rows.length, '市区町村');
/** 県の中でいちばん高い市区町村と低い市区町村の差 (ポイント)。 */
const gap = (e: Evidence, column: string): Item[] => e.prefectures.rows.map((p) => {
  const values = e.cities.rows.filter((r) => r.code!.startsWith(p.pref!)).map((r) => num(r, column));
  return { areaCode: prefectureAreaCodeOf(p.pref!), areaName: p.prefName!, value: Math.round((Math.max(...values) - Math.min(...values)) * 10) / 10 };
});

export const ARTICLES: Article[] = [
  {
    slug: HOSPITAL, from: HOSPITAL,
    facts: (e) => [
      count('200床以上の病院の数', e.summary.facilities as number, '病院'),
      people('10km超に住む人 (2020年・全国)', national(e).far!), share('10km超に住む人の割合 (2020年・全国)', national(e).farPct!),
      share('線を5kmにしたときの割合 (全国)', national(e)['farPct_5km']!), share('線を20kmにしたときの割合 (全国)', national(e)['farPct_20km']!),
    ],
    figures: (e) => [
      { name: 'large-hospital-far-people', label: '200床以上の病院から10km超に住む人の数', year: '2020', subtitle: '直線距離', unit: '人', formula: '最寄りの200床以上の病院まで10km超の500m区画の2020年人口の合計。', items: byPrefecture(e, 'far') },
    ],
  },
  {
    slug: 'geo-large-hospital-distance-elderly', from: HOSPITAL,
    facts: (e) => [
      people('10km超に住む75歳以上 (2025年・全国)', national(e).far_PTD_2025!), share('75歳以上のうち10km超に住む割合 (2025年・全国)', national(e).farPct_PTD_2025!),
      share('総人口のうち10km超に住む割合 (2020年・全国)', national(e).farPct!),
      people('10km超に住む75歳以上 (2050年・全国)', national(e).far_PTD_2050!), share('75歳以上のうち10km超に住む割合 (2050年・全国)', national(e).farPct_PTD_2050!),
      count('75歳以上の割合が総人口の割合より高い県の数', diff(e, 'farPct_PTD_2025', 'farPct').filter((i) => i.value > 0).length, '都道府県'),
      count('10km超に住む75歳以上の人数が2025年から2050年に増える県の数', e.prefectures.rows.filter((r) => num(r, 'far_PTD_2050') > num(r, 'far_PTD_2025')).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'large-hospital-far-elderly-share', label: '200床以上の病院から10km超に住む75歳以上の割合', year: '2025', subtitle: '2025年の推計人口・病院は2020年・直線距離', unit: '%', map: true, formula: '最寄りの200床以上の病院まで10km超の区画の75歳以上推計人口(2025年) ÷ 県の75歳以上推計人口(2025年)。', items: byPrefecture(e, 'farPct_PTD_2025') },
      { name: 'large-hospital-far-elderly-gap', label: '75歳以上の割合と総人口の割合の差', year: '2025', subtitle: '200床以上の病院から10km超・ポイント', unit: 'ポイント', formula: '75歳以上の割合(2025年) − 総人口の割合(2020年)。', items: diff(e, 'farPct_PTD_2025', 'farPct') },
    ],
  },
  {
    slug: 'geo-large-hospital-distance-municipalities', from: HOSPITAL,
    facts: (e) => [
      compared(e), count('住民の全員が10km超に住む市区町村の数', sum(countCities(e, all('farPct'))), '市区町村'),
      count('10km超に住む人が1人もいない市区町村の数', e.cities.rows.filter((r) => num(r, 'far') === 0).length, '市区町村'),
      count('10km超に住む人が半分以上の市区町村の数', e.cities.rows.filter((r) => num(r, 'farPct') >= 50).length, '市区町村'),
    ],
    figures: (e) => [
      { name: 'large-hospital-all-far-municipalities', table: 'cities', label: '全住民が大きな病院から10km超の市区町村の数', year: '2020', subtitle: '200床以上の病院・直線距離', unit: '市区町村', map: true, formula: '最寄りの200床以上の病院まで10km超の人口の割合が100%の市区町村の数。', items: countCities(e, all('farPct')) },
      { name: 'large-hospital-far-cities', table: 'cities', label: '大きな病院から10km超に住む人が多い市区町村', year: '2020', subtitle: '200床以上の病院・直線距離', unit: '人', formula: '最寄りの200床以上の病院まで10km超の区画の2020年人口の合計。', items: topCities(e, 'far', 10) },
    ],
  },
  {
    slug: SCHOOL, from: SCHOOL,
    facts: (e) => [
      count('高校・中等教育学校の数 (2023年度)', e.summary.facilities as number, '校'),
      people('5km超に住む15〜19歳 (2025年・全国)', national(e).far!), share('5km超に住む15〜19歳の割合 (2025年・全国)', national(e).farPct!),
      share('線を3kmにしたときの割合 (全国)', national(e)['farPct_3km']!), share('線を10kmにしたときの割合 (全国)', national(e)['farPct_10km']!),
    ],
    figures: (e) => [
      { name: 'high-school-far-teens', label: '高校から5km超に住む15〜19歳の人数', year: '2025', subtitle: '2025年の推計人口・直線距離', unit: '人', formula: '最寄りの高校まで5km超の500m区画の15〜19歳推計人口(2025年)の合計。', items: byPrefecture(e, 'far') },
    ],
  },
  {
    slug: 'geo-high-school-distance-municipalities', from: SCHOOL,
    facts: (e) => [
      compared(e), count('15〜19歳の全員が5km超に住む市区町村の数', sum(countCities(e, all('farPct'))), '市区町村'),
      count('15〜19歳の全員が10km超に住む市区町村の数', sum(countCities(e, all('farPct_10km'))), '市区町村'),
      count('5km超に住む15〜19歳が1人もいない市区町村の数', e.cities.rows.filter((r) => num(r, 'far') === 0).length, '市区町村'),
    ],
    figures: (e) => [
      { name: 'high-school-all-far-municipalities', table: 'cities', label: '10代全員が高校から5km超の市区町村の数', year: '2025', subtitle: '15〜19歳・2025年の推計人口・直線距離', unit: '市区町村', map: true, formula: '最寄りの高校まで5km超の15〜19歳の割合が100%の市区町村の数。', items: countCities(e, all('farPct')) },
      { name: 'high-school-far-cities', table: 'cities', label: '高校から5km超に住む10代が多い市区町村', year: '2025', subtitle: '15〜19歳・2025年の推計人口・直線距離', unit: '人', formula: '最寄りの高校まで5km超の区画の15〜19歳推計人口(2025年)の合計。', items: topCities(e, 'far', 10) },
    ],
  },
  {
    slug: AIRPORT, from: AIRPORT,
    facts: (e) => [
      count('定期便のある空港の数 (2021年度)', e.summary.facilities as number, '空港'),
      people('50km超に住む人 (2020年・全国)', national(e).far!), share('50km超に住む人の割合 (2020年・全国)', national(e).farPct!),
      share('線を30kmにしたときの割合 (全国)', national(e)['farPct_30km']!), share('線を70kmにしたときの割合 (全国)', national(e)['farPct_70km']!), share('線を100kmにしたときの割合 (全国)', national(e)['farPct_100km']!),
      count('50km超に住む人が1人もいない県の数', e.prefectures.rows.filter((r) => num(r, 'far') === 0).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'airport-mean-distance', label: '最寄りの空港までの平均距離', year: '2020', subtitle: '定期便のある空港・人口で重みづけた直線距離', unit: 'km', formula: '500m区画の中心から最寄りの定期便のある空港までの直線距離を、2020年人口で重みづけて平均した値。', items: byPrefecture(e, 'meanKm') },
    ],
  },
  {
    slug: 'geo-prefectures-without-airport-nearest', from: AIRPORT,
    facts: (e) => {
      const without = e.prefectures.rows.filter((r) => num(r, 'facilities') === 0);
      const nearest = e.table('nearest.csv').rows;
      return [
        count('定期便のある空港が無い府県の数', without.length, '府県'),
        ...without.flatMap((p) => nearest.filter((r) => r.pref === p.pref && num(r, 'sharePct') >= 5).map((r) => share(`${p.prefName}で${r.facility}がいちばん近い人の割合`, num(r, 'sharePct')))),
      ];
    },
    figures: (e) => {
      const without = (r: Row) => num(r, 'facilities') === 0;
      return [
        { name: 'no-airport-prefectures-distance', label: '空港のない府県から最寄りの空港までの平均距離', year: '2020', subtitle: '定期便のある空港・人口で重みづけた直線距離', unit: 'km', formula: '500m区画の中心から最寄りの定期便のある空港までの直線距離を、2020年人口で重みづけて平均した値。', items: byPrefecture(e, 'meanKm', without) },
        { name: 'no-airport-prefectures-far-share', label: '空港のない府県で空港から50km超に住む人の割合', year: '2020', subtitle: '定期便のある空港・直線距離', unit: '%', formula: '最寄りの定期便のある空港まで50km超の区画の2020年人口 ÷ 県の2020年人口。', items: byPrefecture(e, 'farPct', without) },
      ];
    },
  },
  {
    slug: FLOOD, from: FLOOD,
    facts: (e) => [
      compared(e), people('浸水想定区域に住む人 (2020年・全国)', national(e).in2020!), share('浸水想定区域に住む人の割合 (2020年・全国)', national(e).inPct2020!),
      count('割合が90%以上の市区町村の数', e.cities.rows.filter((r) => num(r, 'inPct2020') >= 90).length, '市区町村'),
      count('割合が0%の市区町村の数', e.cities.rows.filter((r) => num(r, 'in2020') === 0).length, '市区町村'),
    ],
    figures: (e) => [
      { name: 'flood-zone-municipality-gap', table: 'cities', label: '浸水想定区域に住む割合の県内の差', year: '2020', subtitle: 'いちばん高い市区町村と低い市区町村の差・想定最大規模', unit: 'ポイント', scheme: 'Blues', map: true, formula: '県内の市区町村の割合の最大 − 最小。', items: gap(e, 'inPct2020') },
      { name: 'flood-zone-people-cities', table: 'cities', label: '浸水想定区域に住む人が多い市区町村', year: '2020', subtitle: '想定最大規模・1km区画の中心点で判定', unit: '人', formula: '区域に中心点が入る1km区画の2020年人口の合計。', items: topCities(e, 'in2020', 10) },
    ],
  },
  {
    slug: 'geo-flood-zone-elderly-children', from: FLOOD,
    facts: (e) => [
      share('総人口のうち区域内に住む割合 (2025年・全国)', national(e).allInPct2025!), share('75歳以上のうち区域内に住む割合 (2025年・全国)', national(e).old75InPct2025!), share('0〜14歳のうち区域内に住む割合 (2025年・全国)', national(e).childInPct2025!),
      people('区域内に住む75歳以上 (2025年・全国)', national(e).old75In2025!), people('区域内に住む75歳以上 (2050年・全国)', national(e).old75In2050!),
      share('区域内の人口に占める75歳以上の割合 (2025年・全国)', national(e).agingInside2025!), share('区域外の人口に占める75歳以上の割合 (2025年・全国)', national(e).agingOutside2025!),
      share('区域内の人口に占める75歳以上の割合 (2050年・全国)', national(e).agingInside2050!), share('区域外の人口に占める75歳以上の割合 (2050年・全国)', national(e).agingOutside2050!),
      count('75歳以上の区域内の割合が総人口の割合より高い県の数', diff(e, 'old75InPct2025', 'allInPct2025').filter((i) => i.value > 0).length, '都道府県'),
      count('0〜14歳の区域内の割合が総人口の割合より高い県の数', diff(e, 'childInPct2025', 'allInPct2025').filter((i) => i.value > 0).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'flood-zone-elderly-share', label: '洪水浸水想定区域に住む75歳以上の割合', year: '2025', subtitle: '2025年の推計人口・想定最大規模', unit: '%', scheme: 'Blues', map: true, formula: '区域に中心点が入る1km区画の75歳以上推計人口(2025年) ÷ 県の75歳以上推計人口(2025年)。', items: byPrefecture(e, 'old75InPct2025') },
      { name: 'flood-zone-elderly-total-gap', label: '75歳以上と総人口の区域内の割合の差', year: '2025', subtitle: '洪水浸水想定区域・2025年の推計人口', unit: 'ポイント', formula: '75歳以上の区域内の割合 − 総人口の区域内の割合 (どちらも2025年)。', items: diff(e, 'old75InPct2025', 'allInPct2025') },
    ],
  },
  {
    slug: FILL, from: FILL,
    facts: (e) => [
      count('大規模盛土造成地の数', e.summary.embankments as number, 'か所'), count('大規模盛土造成地がある市区町村の数', e.summary.municipalitiesWithEmbankment as number, '市区町村'), count('大規模盛土造成地の面積の合計', e.summary.hectares as number, 'ha'),
      people('盛土に住む人の推計 (2020年・全国)', national(e).on2020!), share('盛土に住む人の割合 (2020年・全国)', national(e).sharePct2020!),
      share('半分以上が盛土の区画だけを数えたときの割合 (全国)', national(e).halfPct!), share('盛土に少しでもかかる区画をすべて数えたときの割合 (全国)', national(e).touchingPct!),
    ],
    figures: (e) => [
      { name: 'embankment-people', label: '大規模盛土造成地に住む人の数', year: '2020', subtitle: '盛土の範囲は2023年3月・面積で按分した推計', unit: '人', formula: '250m区画の2020年人口を、大規模盛土造成地に入る面積の割合で分けた合計。', items: byPrefecture(e, 'on2020') },
    ],
  },
  {
    slug: 'geo-embankment-population-municipalities', from: FILL,
    facts: (e) => [
      compared(e), share('盛土に住む人の割合 (2020年・全国)', national(e).sharePct2020!),
      count('盛土に住む人の割合が10%以上の市区町村の数', e.cities.rows.filter((r) => num(r, 'sharePct2020') >= 10).length, '市区町村'),
      count('盛土に住む人がいない市区町村の数', e.cities.rows.filter((r) => num(r, 'on2020') === 0).length, '市区町村'),
    ],
    figures: (e) => [
      { name: 'embankment-share-cities', table: 'cities', label: '大規模盛土造成地に住む人の割合が高い市区町村', year: '2020', subtitle: '盛土の範囲は2023年3月・面積で按分した推計', unit: '%', formula: '250m区画の2020年人口を盛土の面積の割合で分けた合計 ÷ 市区町村の2020年人口。', items: topCities(e, 'sharePct2020', 10) },
      { name: 'embankment-people-cities', table: 'cities', label: '大規模盛土造成地に住む人が多い市区町村', year: '2020', subtitle: '盛土の範囲は2023年3月・面積で按分した推計', unit: '人', formula: '250m区画の2020年人口を盛土の面積の割合で分けた合計。', items: topCities(e, 'on2020', 10) },
    ],
  },
  {
    slug: 'geo-embankment-schools', from: FILL,
    facts: (e) => {
      const s = e.summary.schools as Record<string, number>;
      const listed = e.table('schools-on-embankment.csv').rows;
      const types = [...new Set(listed.map((r) => r.type!))];
      return [
        count('調べた学校の数 (2023年度)', s.schools!, '校'), count('敷地の代表点が盛土の中にある学校の数', s.schoolsOn!, '校'), share('敷地の代表点が盛土の中にある学校の割合', s.schoolsOnPct!),
        count('代表点が盛土の中か50m以内にある学校の数', s.schoolsNear50m!, '校'), count('調べた公立小学校の数', s.elementary!, '校'), count('代表点が盛土の中にある公立小学校の数', s.elementaryOn!, '校'),
        ...types.map((type) => count(`代表点が盛土の中にある${type}の数`, listed.filter((r) => r.type === type).length, '校')),
      ];
    },
    figures: (e) => [
      { name: 'schools-on-embankment', label: '代表点が大規模盛土造成地にある学校の数', year: '2023', subtitle: '学校は2023年度・盛土の範囲は2023年3月', unit: '校', map: true, formula: '学校の代表点が大規模盛土造成地の範囲に入る学校の数。', items: byPrefecture(e, 'schoolsOn') },
      { name: 'schools-on-embankment-share', label: '代表点が大規模盛土造成地にある学校の割合', year: '2023', subtitle: '学校は2023年度・盛土の範囲は2023年3月', unit: '%', formula: '学校の代表点が大規模盛土造成地の範囲に入る学校の数 ÷ 県内の学校の数。', items: byPrefecture(e, 'schoolsOnPct') },
    ],
  },
  {
    slug: HALF, from: HALF,
    facts: (e) => [
      count('公立小学校の数 (2023年度・全国)', national(e).schools!, '校'), count('周りの人口が半分以下になる小学校の数 (全国)', national(e).schoolsHalf!, '校'), share('周りの人口が半分以下になる小学校の割合 (全国)', national(e).schoolsHalfPct!),
      share('0〜14歳の人口で数えたときの割合 (全国)', national(e).schoolsChildHalfPct!), count('周りの人口が増える小学校の数 (全国)', national(e).schoolsGrow!, '校'),
      ...(e.summary.sensitivity as { metres: number; schoolHalfPct: number }[]).filter((s) => s.metres !== 2000).map((s) => share(`半径を${s.metres / 1000}kmにしたときの割合 (全国)`, s.schoolHalfPct)),
    ],
    figures: (e) => [
      { name: 'schools-halving-count', label: '周りの人口が半分以下になる小学校の数', year: '2050', subtitle: '2km以内の人口を2020年と比較・公立小学校', unit: '校', formula: '代表点から2km以内の人口が2050年に2020年の半分以下になる公立小学校の数。', items: byPrefecture(e, 'schoolsHalf') },
    ],
  },
  {
    slug: 'geo-halving-area-hospitals', from: HALF,
    facts: (e) => [
      count('病院の数 (2020年・全国)', national(e).hospitals!, '病院'), count('周りの人口が半分以下になる病院の数 (全国)', national(e).hospitalsHalf!, '病院'), share('周りの人口が半分以下になる病院の割合 (全国)', national(e).hospitalsHalfPct!),
      count('診療所の数 (2020年・全国)', national(e).clinics!, 'か所'), count('周りの人口が半分以下になる診療所の数 (全国)', national(e).clinicsHalf!, 'か所'), share('周りの人口が半分以下になる診療所の割合 (全国)', national(e).clinicsHalfPct!),
      share('周りの人口が半分以下になる公立小学校の割合 (全国)', national(e).schoolsHalfPct!),
    ],
    figures: (e) => [
      { name: 'hospital-population-halving-share', label: '周りの人口が半分以下になる病院の割合', year: '2050', subtitle: '2km以内の人口を2020年と比較・病院は2020年のまま', unit: '%', map: true, formula: '代表点から2km以内の人口が2050年に2020年の半分以下になる病院の数 ÷ 県内の病院の数。', items: byPrefecture(e, 'hospitalsHalfPct') },
      { name: 'clinic-population-halving-share', label: '周りの人口が半分以下になる診療所の割合', year: '2050', subtitle: '2km以内の人口を2020年と比較・診療所は2020年のまま', unit: '%', formula: '代表点から2km以内の人口が2050年に2020年の半分以下になる診療所の数 ÷ 県内の診療所の数。', items: byPrefecture(e, 'clinicsHalfPct') },
    ],
  },
  {
    slug: 'geo-halving-area-schools-municipalities', from: HALF,
    facts: (e) => [
      count('公立小学校が5校以上ある市区町村の数', e.cities.rows.length, '市区町村'),
      count('小学校のすべてで周りの人口が半分以下になる市区町村の数', sum(countCities(e, all('schoolsHalfPct'))), '市区町村'),
      count('半分以上の小学校で周りの人口が半分以下になる市区町村の数', e.cities.rows.filter((r) => num(r, 'schoolsHalfPct') >= 50).length, '市区町村'),
      count('周りの人口が半分以下になる小学校が1校も無い市区町村の数', e.cities.rows.filter((r) => num(r, 'schoolsHalf') === 0).length, '市区町村'),
    ],
    figures: (e) => [
      { name: 'schools-halving-cities', table: 'cities', label: '周りの人口が半分以下になる小学校が多い市区町村', year: '2050', subtitle: '2km以内の人口を2020年と比較・公立小学校', unit: '校', formula: '代表点から2km以内の人口が2050年に2020年の半分以下になる公立小学校の数。', items: topCities(e, 'schoolsHalf', 10) },
      { name: 'schools-majority-halving-municipalities', table: 'cities', label: '半分以上の小学校で周りの人口が半減する市区町村の数', year: '2050', subtitle: '公立小学校が5校以上ある市区町村', unit: '市区町村', map: true, formula: '周りの人口が半分以下になる公立小学校の割合が50%以上の市区町村の数 (公立小学校が5校以上ある市区町村)。', items: countCities(e, (r) => num(r, 'schoolsHalfPct') >= 50) },
    ],
  },
  // 追加の 10 指標 (2026-12-27)。主な地図と順位は指標の計算が書くので、ここでは続きの図だけを足す。
  ...distanceArticle('geo-nearest-hospital-outside-prefecture', '200床以上の病院', 'いちばん近い200床以上の病院が県外にある', [['5km', 'さらにその病院まで5km超の人の割合'], ['10km', 'さらにその病院まで10km超の人の割合']], (e) => [
    count('県外の病院がいちばん近い人が1人もいない県の数', e.prefectures.rows.filter((r) => num(r, 'far') === 0).length, '都道府県'),
    count('住民の全員が県外の病院のほうが近い市区町村の数', sum(countCities(e, all('farPct'))), '市区町村'),
  ], (e) => [
    { name: 'outside-hospital-cities', table: 'cities', label: '県外の大きな病院が近い人が多い市区町村', year: '2020', subtitle: '200床以上の病院・直線距離', unit: '人', formula: 'いちばん近い200床以上の病院が別の都道府県にある区画の2020年人口の合計。', items: topCities(e, 'far', 10) },
  ]),
  ...distanceArticle('geo-shinkansen-distance-prefectures', '新幹線の駅', '新幹線の駅から30km超に住む', [['10km', '線を10kmにしたときの割合'], ['50km', '線を50kmにしたときの割合'], ['100km', '線を100kmにしたときの割合']], (e) => [
    count('住民の全員が30km超に住む県の数', e.prefectures.rows.filter(all('farPct')).length, '都道府県'),
    count('新幹線の駅が無い県の数', e.prefectures.rows.filter((r) => num(r, 'facilities') === 0).length, '都道府県'),
  ], (e) => [
    { name: 'shinkansen-mean-distance', label: '最寄りの新幹線の駅までの平均距離', year: '2020', subtitle: '人口で重みづけた直線距離・駅は2025年末', unit: 'km', formula: '500m区画の中心から最寄りの新幹線の駅までの直線距離を、2020年人口で重みづけて平均した値。', items: byPrefecture(e, 'meanKm') },
  ]),
  ...distanceArticle('geo-special-needs-school-distance-prefectures', '特別支援学校', '特別支援学校から10km超に住む5〜19歳', [['5km', '線を5kmにしたときの割合'], ['20km', '線を20kmにしたときの割合']], (e) => [
    count('5〜19歳の全員が10km超に住む市区町村の数', sum(countCities(e, all('farPct'))), '市区町村'),
  ], (e) => [
    { name: 'special-needs-school-far-children', label: '特別支援学校から10km超に住む5〜19歳の人数', year: '2025', subtitle: '学校は2023年度・直線距離', unit: '人', formula: '最寄りの特別支援学校まで10km超の区画の5〜19歳推計人口(2025年)の合計。', items: byPrefecture(e, 'far') },
  ]),
  ...distanceArticle('geo-prefectural-capital-distance', '県庁所在地の市役所', '県庁所在地の市役所から50km超に住む', [['30km', '線を30kmにしたときの割合'], ['100km', '線を100kmにしたときの割合']], (e) => [
    count('50km超に住む人が1人もいない県の数', e.prefectures.rows.filter((r) => num(r, 'far') === 0).length, '都道府県'),
  ], (e) => [
    { name: 'capital-mean-distance', label: '県庁所在地の市役所までの平均距離', year: '2020', subtitle: '同じ県の中・人口で重みづけた直線距離', unit: 'km', formula: '500m区画の中心から同じ県の県庁所在地の市役所までの直線距離を、2020年人口で重みづけて平均した値。', items: byPrefecture(e, 'meanKm') },
  ]),
  ...distanceArticle('geo-railway-station-distance-prefectures', '路線ごとに数えた鉄道の駅', '鉄道の駅から5km超に住む', [['2km', '線を2kmにしたときの割合'], ['10km', '線を10kmにしたときの割合']], (e) => [
    compared(e), count('住民の全員が5km超に住む市区町村の数', sum(countCities(e, all('farPct'))), '市区町村'),
  ], (e) => [
    { name: 'station-far-cities', table: 'cities', label: '鉄道の駅から5km超に住む人が多い市区町村', year: '2020', subtitle: '直線距離・駅は2025年末', unit: '人', formula: '最寄りの鉄道の駅まで5km超の区画の2020年人口の合計。', items: topCities(e, 'far', 10) },
  ]),
  ...([
    ['geo-sloping-land-population', '平均の傾きが5度以上の土地に住む', '度', [3, 8, 10], 'sloping-land-cities', '傾いた土地に住む人が多い市区町村', '1km区画の平均の傾きが5度以上', '平均傾斜角度が5度以上の1km区画の2020年人口の合計。'],
    ['geo-high-elevation-population', '標高300m以上の土地に住む', 'm', [100, 200, 500], 'high-elevation-cities', '標高300m以上の土地に住む人が多い市区町村', '1km区画の平均標高', '平均標高が300m以上の1km区画の2020年人口の合計。'],
  ] as const).map(([slug, phrase, unit, lines, name, label, subtitle, formula]): Article => ({
    slug, from: slug,
    facts: (e) => [
      people(`${phrase}人 (2020年・全国)`, national(e).over!), share(`${phrase}人の割合 (2020年・全国)`, national(e).overPct!),
      people(`${phrase}人 (2050年・全国)`, national(e).over2050!), share(`${phrase}人の割合 (2050年・全国)`, national(e).overPct2050!),
      share(`75歳以上のうち${phrase}人の割合 (2025年・全国)`, national(e).old75OverPct2025!), share(`総人口のうち${phrase}人の割合 (2025年・全国)`, national(e).allOverPct2025!),
      ...lines.map((l) => share(`線を${l}${unit}にしたときの割合 (全国)`, national(e)[`overPct_${l}`]!)),
      compared(e), count(`住民の半分以上が${phrase}市区町村の数`, e.cities.rows.filter((r) => num(r, 'overPct') >= 50).length, '市区町村'),
    ],
    figures: (e) => [{ name, table: 'cities', label, year: '2020', subtitle, unit: '人', formula, items: topCities(e, 'over', 10) }],
  })),
  {
    slug: 'geo-population-weighted-density', from: 'geo-population-weighted-density',
    facts: (e) => [
      count('人口で重みづけた人口密度 (2020年・全国)', national(e).density2020!, '人/km²'), count('人口で重みづけた人口密度 (2050年・全国)', national(e).density2050!, '人/km²'),
      share('1km²あたり4,000人以上の区画に住む人の割合 (2020年・全国)', national(e).densePct2020!), share('1km²あたり4,000人以上の区画に住む人の割合 (2050年・全国)', national(e).densePct2050!),
      count('2050年に人口で重みづけた密度が上がる県の数', e.prefectures.rows.filter((r) => num(r, 'density2050') > num(r, 'density2020')).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'dense-area-population-share', label: '1km²あたり4,000人以上の区画に住む人の割合', year: '2020', subtitle: '500m区画の人口密度', unit: '%', formula: '人口密度が1km²あたり4,000人以上の500m区画の2020年人口 ÷ 県の2020年人口。', items: byPrefecture(e, 'densePct2020') },
      { name: 'population-weighted-density-cities', table: 'cities', label: '人口で重みづけた人口密度が高い市区町村', year: '2020', subtitle: '500m区画の人口密度の、人から見た平均', unit: '人/km²', formula: '500m区画の人口密度を、その区画の人口で重みづけて平均した値。', items: topCities(e, 'density2020', 10) },
    ],
  },
  {
    slug: 'geo-municipalities-without-railway-station', from: 'geo-municipalities-without-railway-station',
    facts: (e) => [
      count('鉄道の駅の数 (300m以内で同じ名前の駅は1駅・全国)', national(e).stations!, '駅'), count('鉄道の駅の数 (路線ごとに数えた場合・全国)', national(e).lineStations!, '駅'),
      count('市区町村の数', national(e).municipalities!, '市区町村'), count('鉄道の駅が無い市区町村の数 (全国)', national(e).withoutStation!, '市区町村'),
      count('駅の無い市区町村が1つも無い県の数', e.prefectures.rows.filter((r) => num(r, 'withoutStation') === 0).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'municipalities-without-station', label: '鉄道の駅が無い市区町村の数', year: '2025', subtitle: '2025年末の鉄道の駅', unit: '市区町村', map: true, formula: '境界の中に鉄道の駅 (N02-25) が1つも無い市区町村の数。', items: byPrefecture(e, 'withoutStation') },
      { name: 'municipalities-without-station-share', label: '鉄道の駅が無い市区町村の割合', year: '2025', subtitle: '2025年末の鉄道の駅', unit: '%', formula: '境界の中に鉄道の駅 (N02-25) が1つも無い市区町村の数 ÷ 市区町村の数。', items: byPrefecture(e, 'withoutStationPct') },
    ],
  },
  {
    slug: 'geo-uninhabited-land-prefectures', from: 'geo-uninhabited-land-prefectures',
    facts: (e) => [
      count('人が住んでいない区画の面積 (2020年・全国)', national(e).emptyKm2!, 'km²'), share('人が住んでいない区画の面積の割合 (2020年・全国)', national(e).emptyPct2020!),
      count('人が住んでいない区画の面積 (2050年・全国)', national(e).emptyKm2In2050!, 'km²'), share('人が住んでいない区画の面積の割合 (2050年・全国)', national(e).emptyPct2050!),
      count('割合が50%を下回る県の数 (2020年)', e.prefectures.rows.filter((r) => num(r, 'emptyPct2020') < 50).length, '都道府県'),
    ],
    figures: (e) => [
      { name: 'uninhabited-land-increase', label: '人の住まない土地の割合の2050年までの増え方', year: '2050', subtitle: '2020年からの差・2050年は推計人口が1人未満の区画', unit: 'ポイント', formula: '2050年の割合 − 2020年の割合。', items: diff(e, 'emptyPct2050', 'emptyPct2020') },
    ],
  },
];

/** 最寄りの施設までの距離の指標 1 本ぶんの記事。全国の人数と割合・線を変えた値・2050年は、どの施設でも同じ並びで書く。 */
function distanceArticle(slug: string, facility: string, phrase: string, lines: [string, string][], facts: Article['facts'], figures: Article['figures']): Article[] {
  return [{
    slug, from: slug, figures,
    facts: (e) => {
      const n = national(e);
      const who = phrase.endsWith('歳') ? phrase : `${phrase}人`;
      const [year, later] = slug.includes('special-needs') ? ['2025', 'PT02_2050+PT03_2050+PT04_2050'] : ['2020', 'PTN_2050'];
      return [
        count(`${facility}の数`, e.summary.facilities as number, facility.includes('駅') ? '駅' : facility.includes('学校') ? '校' : 'か所'),
        people(`${who} (${year}年・全国)`, n.far!), share(`${who}の割合 (${year}年・全国)`, n.farPct!),
        ...lines.map(([line, label]) => share(`${label} (${year}年・全国)`, n[`farPct_${line}`]!)),
        people(`${who} (2050年・全国)`, n[`far_${later}`]!), share(`${who}の割合 (2050年・全国)`, n[`farPct_${later}`]!),
        ...facts(e),
      ];
    },
  }];
}

function main(only: string[]) {
  const opened = new Map<string, Evidence>();
  for (const article of ARTICLES.filter((a) => only.length === 0 || only.includes(a.slug))) {
    const e = opened.get(article.from) ?? openEvidence(article.from);
    opened.set(article.from, e);
    for (const { table = 'prefectures', ...figure } of article.figures(e)) writeFigure(article.slug, article.from, { ...figure, source: e[table] });
    writeFacts(article.slug, '全国の値と件数', article.facts(e));
    console.log(`${article.slug}: 図と事実を書いた`);
  }
}
if (process.argv[1]?.endsWith('growth/articles.ts')) main(process.argv.slice(2));
