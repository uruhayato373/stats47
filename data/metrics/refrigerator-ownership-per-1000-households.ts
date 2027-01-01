import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const refrigeratorOwnershipPer1000Households: MetricConfig = {
  "key": "refrigerator-ownership-per-1000-households",
  "title": "1000世帯当たりの冷蔵庫の保有台数",
  "subtitle": "二人以上の世帯",
  "description": "全国消費実態調査で、二人以上の世帯が持っている冷蔵庫の数（千世帯当たり）。",
  "note": "二人以上の世帯の値で、一人暮らしは含まない。調査した年の秋に調べた標本調査。1999年以前は当時の集計方法による値で、その後の年とは作り方が少し違う。",
  "unit": "台",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003108733",
    "cdTab": "001",
    "cdCat02": "07001",
    "cdCat03": "00270",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108733"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003108769",
    "cdCat01": "00270",
    "cdCat03": "07001",
    "cdTab": "001",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003108769"
  },
  "supplementalSources": [
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000111013",
        "cdCat01": "001",
        "cdCat03": "001",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "020",
            "021"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111013"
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
        "statsDataId": "0000110297",
        "cdCat01": "1",
        "cdCat02": "00",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "015",
            "016"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110297"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "cdCat03": "001",
        "cdCat04": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "023",
            "024"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110589"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0000110149",
        "cdCat01": "1",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "020",
            "021"
          ]
        },
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000110149"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003015920",
        "cdCat02": "07001",
        "cdCat03": "001",
        "cdCat01": "T023",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003015920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "cdCat03": "001",
        "cdCat04": "001",
        "cdCat02": "022",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000111470"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "national-household-survey",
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
