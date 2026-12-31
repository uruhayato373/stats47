import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalityUnder50000PopulationRatio: MetricConfig = {
  "key": "municipality-under-50000-population-ratio",
  "title": "人口5万人未満の市町村に住む人の割合",
  "description": "人口が5万人に満たない市町村に住んでいる人の割合。",
  "note": "政令指定都市や特別区は市や区部全体を1つと数える。市町村合併の前後で割合が大きく変わる。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411217",
    "cdTab": "020",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "170",
        "180",
        "190",
        "200",
        "210",
        "220",
        "240"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411217"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003410291",
        "cdTab": "020",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "170",
            "180",
            "190",
            "200",
            "210",
            "220",
            "240"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003410291"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003406578",
        "cdTab": "020",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "170",
            "180",
            "190",
            "200",
            "210",
            "220",
            "240"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003406578"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2000,
      2005,
      2010,
      2015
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
