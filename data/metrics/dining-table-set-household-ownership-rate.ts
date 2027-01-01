import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const diningTableSetHouseholdOwnershipRate: MetricConfig = {
  "key": "dining-table-set-household-ownership-rate",
  "title": "ダイニングテーブルセットを持つ世帯の割合",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうち食堂セット（食卓と椅子のセット）を持っている世帯の割合。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。1999年以前は当時の集計方法による値で、その後の年とは作り方が少し違う。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003108733",
    "cdTab": "002",
    "cdCat02": "07001",
    "cdCat03": "00400",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108733"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003108769",
    "cdCat01": "00400",
    "cdCat03": "07001",
    "cdTab": "002",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108769"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015920",
        "cdCat01": "T042",
        "cdCat02": "07001",
        "cdCat03": "002",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000111470",
        "cdCat01": "001",
        "cdCat02": "038",
        "cdCat03": "002",
        "cdCat04": "001",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111470"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000111013",
        "cdCat01": "001",
        "cdCat02": "037",
        "cdCat03": "002",
        "cdCat04": "001",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110589",
        "cdCat01": "001",
        "cdCat02": "051",
        "cdCat03": "002",
        "cdCat04": "001",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110589"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1984
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110150",
        "cdCat01": "1",
        "cdCat02": "006",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1989
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110298",
        "cdCat01": "1",
        "cdCat02": "00",
        "cdCat03": "046",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110298"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2019年以降の全国家計構造調査は主要耐久消費財の所有状況を調べていない"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1984,
      1989,
      1994,
      1999,
      2004,
      2009,
      2014
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
