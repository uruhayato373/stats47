import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWith300OrMoreRegularEmployees: MetricConfig = {
  "key": "companies-with-300-or-more-regular-employees",
  "title": "常用雇用者300人以上の会社の数",
  "description": "常用雇用者が300人以上の会社企業の数。",
  "note": "本社の所在地の都道府県で数える。事業所ではなく会社の単位で数える。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。",
  "unit": "社",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004028864",
    "cdTab": "202-2024",
    "cdCat01": "AR",
    "cdCat02": "0",
    "cdCat04": "00",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "08",
        "09",
        "10",
        "11"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004028864"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032668",
        "cdCat01": "001",
        "cdTab": "042",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032668"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003111176",
        "cdCat01": "004",
        "cdTab": "174",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "009",
            "010",
            "011",
            "012"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003111176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003449721",
        "cdTab": "202-2021",
        "cdCat01": "AR",
        "cdCat03": "00",
        "cdCat04": "0",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "08",
            "09",
            "10",
            "11"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003449721"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218840",
        "cdTab": "003",
        "cdCat01": "040",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "080",
            "090",
            "100",
            "110"
          ]
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218840"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090068",
        "cdTab": "003",
        "cdCat01": "007",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "020",
            "023",
            "024",
            "025"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090068"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009691",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisSum": {
          "axis": "cat03",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009691"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041471",
        "cdCat01": "001",
        "cdCat03": "000",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041471"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041193",
        "cdCat01": "001",
        "cdCat03": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041193"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041039",
        "cdCat01": "001",
        "cdCat03": "001",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "008",
            "009",
            "010",
            "011"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      1999,
      2001,
      2006,
      2009,
      2012,
      2014,
      2016,
      2021,
      2024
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
