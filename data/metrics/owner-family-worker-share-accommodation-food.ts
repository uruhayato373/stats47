import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ownerFamilyWorkerShareAccommodationFood: MetricConfig = {
  "key": "owner-family-worker-share-accommodation-food",
  "title": "宿泊業・飲食サービス業で働く人に占める個人業主と家族従業者の割合",
  "description": "経済センサス‐活動調査で、宿泊業・飲食サービス業の民営事業所の従業者のうち、個人業主と無給の家族従業者の割合。",
  "note": "2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003449719",
    "cdTab": "113-2021",
    "cdCat01": "M",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1",
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003449719"
  },
  "supplementalSources": [
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090112",
        "cdCat01": "000",
        "cdCat03": "17470",
        "cdTab": "005",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090112"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218582",
        "cdCat01": "000",
        "cdCat03": "15140",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "3670",
            "3700"
          ],
          "denominatorCodes": [
            "005"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218582"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003032540",
        "cdCat02": "001",
        "cdCat01": "543",
        "cdTab": "004",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032540"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003120824",
        "cdCat02": "001",
        "cdCat03": "5390",
        "cdTab": "004",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003120824"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041671",
        "cdCat01": "016",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041671"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2004,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
