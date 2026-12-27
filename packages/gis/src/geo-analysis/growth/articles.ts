/**
 * 地図データと人口を重ねた記事 15 本の、図と事実の指定。6 本の計算がすべて PASS したあとに実行する。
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
];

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
