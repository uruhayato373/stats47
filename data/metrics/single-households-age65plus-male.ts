import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const singleHouseholdsAge65plusMale: MetricConfig = {
  entities: [
    "prefecture",
    "city"
  ],
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
  key: 'single-households-age65plus-male',
  title: '65歳以上の男性単独世帯数',
  description:
    '国勢調査の一般世帯のうち、世帯主が65歳以上の男性である単独世帯数。',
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
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
      2015,
      2020,
      2025
    ]
  },
  source: {
    kind: 'estat',
    statsDataId: '0003445081',
    cdTab: '2020_16',
    cdCat01: '1',
    cdCat02: '0',
    cdCat03: 'R2',
    cdCat04: '3',
    displayName: '総務省「令和2年国勢調査」人口等基本集計 第12-1表',
    url: 'https://www.e-stat.go.jp/dbview?sid=0003445081',
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065865",
    "cdCat01": "1",
    "cdCat02": "00",
    "cdCat03": "R3",
    "cdTab": "2025_16",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065865"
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
        "cdCat05": "0010",
        "cdCat04": "1770",
        "cdCat01": "0310",
        "cdCat02": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003154901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065904",
        "cdTab": "2025_16",
        "cdCat01": "1",
        "cdCat03": "R2",
        "cdCat04": "3",
        "cdCat02": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065904"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1995,
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032038",
        "cdTab": "6",
        "cdCat03": "001",
        "cdCat02": "565",
        "cdCat01": "0320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032038"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038620",
        "cdTab": "6",
        "cdCat01": "0320",
        "cdCat02": "000",
        "cdCat03": "565",
        "cdCat04": "001",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038620"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032038",
        "cdTab": "6",
        "cdCat01": "0320",
        "cdCat02": "565",
        "cdCat03": "001",
        "displayName": "総務省「令和2年国勢調査」人口等基本集計 第12-1表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032038"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410427",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdTab": "1060",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410427"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410427",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdTab": "1060",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410427"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410427",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdTab": "1060",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410427"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445105",
        "cdCat01": "1",
        "cdCat02": "00",
        "cdCat03": "R3",
        "cdTab": "2020_16",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445105"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003155109",
        "cdCat01": "0310",
        "cdCat02": "2110",
        "cdCat03": "0000",
        "cdCat04": "0010",
        "cdTab": "6",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003155109"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038602",
        "cdCat01": "00710",
        "cdCat02": "001",
        "cdCat03": "0320",
        "cdCat04": "565",
        "cdTab": "6",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038602"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
};
