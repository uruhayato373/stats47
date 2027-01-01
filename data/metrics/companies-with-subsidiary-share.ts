import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithSubsidiaryShare: MetricConfig = {
  "key": "companies-with-subsidiary-share",
  "title": "子会社を持つ会社の割合",
  "description": "会社企業のうち、子会社を持つ会社の割合。",
  "note": "本社の所在地の都道府県で数える。子会社が海外だけにある会社も含む。2006年までは事業所・企業統計調査の値で、2009年からの経済センサスとは調査の方法が違うため、前後をそのまま比べられない。1996年は2001年より高く、親会社・子会社の範囲の定め方が違う可能性がある。",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003111204",
    "cdCat01": "000",
    "cdCat02": "010",
    "axisRatio": {
      "axis": "tab",
      "numeratorCodes": [
        "059",
        "061",
        "064"
      ],
      "denominatorCodes": [
        "040"
      ]
    },
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003111204"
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
        "statsDataId": "0003032699",
        "cdCat01": "000",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "tab",
          "numeratorCodes": [
            "059",
            "061",
            "064"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003032699"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009703",
        "cdCat02": "001",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "004",
            "007",
            "012"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009703"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041477",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001",
            "002",
            "003"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041477"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041048",
        "cdCat01": "001",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "007",
            "008",
            "009"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041048"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い (この項目を公表した経済センサス‐基礎調査の表)"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1996,
      2001,
      2006,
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
