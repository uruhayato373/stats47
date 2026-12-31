import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companiesWithSubsidiaryShare: MetricConfig = {
  "key": "companies-with-subsidiary-share",
  "title": "子会社を持つ会社の割合",
  "description": "会社企業のうち、子会社を持つ会社の割合。",
  "note": "本社の所在地の都道府県で数える。子会社が海外だけにある会社も含む。",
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
