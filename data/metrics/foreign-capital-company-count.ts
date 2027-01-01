import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignCapitalCompanyCount: MetricConfig = {
  "key": "foreign-capital-company-count",
  "title": "外国資本が入っている会社の数",
  "description": "資本金のうち外国の資本が占める比率が0％を超える会社企業の数。",
  "note": "本社の所在地の都道府県で数える。比率の大きさは問わない。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111163",
    "cdTab": "040",
    "cdCat01": "000",
    "cdCat03": "000",
    "cdCat04": "010",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "002",
        "003",
        "004",
        "005",
        "006",
        "007",
        "008"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111163"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032690",
        "cdTab": "040",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032690"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003000458",
        "cdCat01": "000",
        "cdCat02": "001",
        "cdCat03": "000",
        "cdCat05": "001",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003000458"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090174",
        "cdTab": "002",
        "cdCat01": "000",
        "cdCat03": "010",
        "cdCat04": "000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090174"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218855",
        "cdTab": "002",
        "cdCat01": "000",
        "cdCat02": "00010",
        "cdCat04": "000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "020",
            "030",
            "040",
            "050",
            "060",
            "070",
            "080"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218855"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004006280",
        "cdTab": "202-2021",
        "cdCat01": "AR",
        "cdCat02": "0",
        "cdCat03": "00",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "02",
            "03",
            "04",
            "05",
            "06",
            "07",
            "08"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004006280"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "e-Stat のデータベースに2021年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2006,
      2009,
      2012,
      2014,
      2016,
      2021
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "社/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
