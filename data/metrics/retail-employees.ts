import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const retailEmployees: MetricConfig = {
  key: 'retail-employees',
  title: '小売業従業者数',
  description: '小売業の事業所で業務に従事する人数を都道府県別・市区町村別に比較する。',
  note: '個人業主・無給家族従業者・有給役員・常用雇用者を含む調査日の人数で、卸売業は含まない。2007年までと2014年は商業統計調査、2011・2016・2021年は経済センサス‐活動調査の値で、調査によって対象の事業所が少し違う。2021年は前の回より全国の合計が約15%少なく、増減をそのまま読まない。',
  unit: '人',
  category: 'commercial',
  source: {
    kind: 'estat',
    statsDataId: '0000010103',
    cdTab: '00001',
    cdCat01: 'C350302',
    displayName: '社会・人口統計体系',
    url: 'https://www.e-stat.go.jp/dbview?sid=0000010103',
  },
  citySource: {
    kind: 'estat',
    statsDataId: '0000020203',
    cdCat01: 'C350302',
    displayName: '社会・人口統計体系（市区町村データ・廃置分合処理済）',
    url: 'https://www.e-stat.go.jp/dbview?sid=0000020203',
  },
  entities: ['prefecture', 'city'],
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: { years: [1976, 1979, 1982, 1985, 1988, 1991, 1994, 1997, 1999, 2002, 2004, 2007, 2011, 2014, 2016, 2021] },
  yearFormat: 'calendar',
  display: { conversionFactor: 1, decimalPlaces: 0 },
  isActive: true,
};
