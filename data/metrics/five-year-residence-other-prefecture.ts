import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from '../../packages/data-configs/src/types';

export const fiveYearResidenceOtherPrefecture: MetricConfig = {
  entities: ['prefecture', 'city'],
  yearFormat: 'calendar',
  display: {
    conversionFactor: 1,
    decimalPlaces: 0,
  },
  isActive: true,
  key: 'five-year-residence-other-prefecture',
  title: '5年前は他県に住んでいた5歳以上人口',
  description:
    "調査年の10月1日現在の5歳以上常住者を、5年前の常住地と比較した人数。",
  note: "国勢調査・男女計・現住地による県帰属。5歳未満と年齢不詳を含まない。5年間に発生した転居回数ではなく、両時点の常住地の違いを表す。5年前の常住市区町村不詳と移動状況不詳は除外補完せず、内訳表で別掲。",
  unit: '人',
  category: 'population',
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  years: {
    "years": [
      1990,
      2000,
      2010,
      2015,
      2020,
      2025
    ]
  },
  source: {
    kind: 'estat',
    statsDataId: '0003447398',
    cdTab: '2020_01',
    cdCat01: '0',
    cdCat02: 'R1',
    cdCat03: '00213',
    displayName: '総務省「令和2年国勢調査」移動人口の男女・年齢等集計 第1表',
    url: 'https://www.e-stat.go.jp/dbview?sid=0003447398',
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003169840",
        "cdTab": "020",
        "cdCat01": "00070",
        "cdCat02": "1520",
        "cdCat03": "0000",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003169840"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2025
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004069856",
        "cdTab": "2025_01",
        "cdCat02": "R1",
        "cdCat03": "00213",
        "cdCat01": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004069856"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003124350",
        "cdTab": "020",
        "cdCat02": "028",
        "cdCat03": "000",
        "cdCat01": "00070",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124350"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410871",
        "cdCat01": "000",
        "cdCat02": "140",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410871"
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
        "statsDataId": "0003388239",
        "cdCat01": "100",
        "cdCat02": "140",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003388239"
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
        "statsDataId": "0003124350",
        "cdCat01": "00070",
        "cdCat02": "028",
        "cdCat03": "000",
        "cdTab": "020",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003124350"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
};
