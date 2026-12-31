import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shortSunshineDwellingRate: MetricConfig = {
  "key": "short-sunshine-dwelling-rate",
  "title": "日当たりが1日3時間未満の住宅の割合",
  "description": "住宅のうち、1日の日照時間が3時間未満の住宅の割合。",
  "note": "日照時間が分からない住宅は分母に含めない。住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000081815",
    "cdCat01": "00700",
    "cdCat02": "000",
    "cdCat04": "001",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "001",
        "002"
      ],
      "denominatorCodes": [
        "001",
        "002",
        "003",
        "004"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000081815"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080777",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat05": "001",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080777"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1988
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080340",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "001",
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 1998,
    "reason": "e-Stat のデータベースに1998年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1988,
      1993,
      1998
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
