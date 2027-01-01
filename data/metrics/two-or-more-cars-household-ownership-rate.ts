import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const twoOrMoreCarsHouseholdOwnershipRate: MetricConfig = {
  "key": "two-or-more-cars-household-ownership-rate",
  "title": "車を2台以上持つ世帯の割合",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯のうち2台以上の自動車を持っている世帯の割合。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。1999年以前は当時の集計方法による値で、その後の年とは作り方が少し違う。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003108733",
    "cdTab": "002",
    "cdCat02": "07001",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "00480",
        "00490"
      ]
    },
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108733"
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
        "cdCat02": "07001",
        "cdCat03": "002",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "T053",
            "T054"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000111470",
        "cdCat01": "001",
        "cdCat03": "002",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "049",
            "050"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111470"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000111013",
        "cdCat01": "001",
        "cdCat03": "002",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "048",
            "049"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111013"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110589",
        "cdCat01": "001",
        "cdCat03": "002",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "063",
            "064"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110589"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1984
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000110150",
        "cdCat01": "1",
        "cdCat02": "063",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110150"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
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
        "cdCat03": "052",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110298"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "2019年以降の全国家計構造調査は主要耐久消費財の所有状況を調べていない"
  },
  "entities": [
    "prefecture"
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
