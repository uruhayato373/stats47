import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const parkingOnSiteCarHouseholdRate: MetricConfig = {
  "key": "parking-on-site-car-household-rate",
  "title": "車を持つ世帯のうち敷地内に駐車場がある割合",
  "description": "自動車を持っている主世帯のうち、住宅の敷地内に駐車スペースがある世帯の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0000083445",
    "cdCat01": "00700",
    "cdCat02": "000",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "001"
      ],
      "denominatorCodes": [
        "001",
        "002"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000083445"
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
        "statsDataId": "0000080637",
        "cdCat01": "00700",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "006"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080637"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "e-Stat のデータベースに2003年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1993,
      2003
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
