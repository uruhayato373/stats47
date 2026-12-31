import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const singleHouseholdsAge65plusFemale: MetricConfig = {
  entities: ['prefecture'],
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
  key: 'single-households-age65plus-female',
  title: '65歳以上の女性単独世帯数',
  description:
    '国勢調査の一般世帯のうち、世帯主が65歳以上の女性である単独世帯数。',
  note: "調査年の10月1日現在、常住地別、国籍・配偶関係総数。単独世帯は世帯員1人の一般世帯で、施設等の世帯を含まない。年齢不詳は65歳以上に配分せず、別の内訳表で表示する。",
  unit: '世帯',
  category: 'population',
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    "years": [
      1995,
      2000,
      2005,
      2015,
      2020,
      2025
    ]
  },
  source: {
    kind: 'estat',
    statsDataId: '0003445081',
    cdTab: '2020_16',
    cdCat01: '2',
    cdCat02: '0',
    cdCat03: 'R2',
    cdCat04: '3',
    displayName: '総務省「令和2年国勢調査」人口等基本集計 第12-1表',
    url: 'https://www.e-stat.go.jp/dbview?sid=0003445081',
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003154901",
        "cdTab": "6",
        "cdCat05": "0020",
        "cdCat04": "1770",
        "cdCat01": "0310",
        "cdCat02": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065904",
        "cdTab": "2025_16",
        "cdCat01": "2",
        "cdCat03": "R2",
        "cdCat04": "3",
        "cdCat02": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032038",
        "cdTab": "6",
        "cdCat03": "002",
        "cdCat02": "565",
        "cdCat01": "0320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032038"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
};
