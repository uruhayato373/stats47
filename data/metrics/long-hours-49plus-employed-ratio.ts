import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const longHours49plusEmployedRatio: MetricConfig = {
  "key": "long-hours-49plus-employed-ratio",
  "title": "長い時間働く就業者の割合",
  "subtitle": "週49時間以上",
  "description": "調査の週に働いた人のうち、就業時間が49時間以上の人が占める割合。",
  "note": "住んでいる県で数える。調査の週の1週間に働いた時間。分母は調査の週に働いた人で、休業者と就業時間が不詳の人は含まない。自営業主を含む。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000033962",
    "cdCat01": "00700",
    "cdCat02": "000",
    "cdCat03": "000",
    "cdCat04": "000",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "012",
        "013"
      ],
      "denominatorCodes": [
        "002",
        "006",
        "009"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000033962"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033144",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "012",
            "013"
          ],
          "denominatorCodes": [
            "002",
            "006",
            "009"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033144"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2005,
    "reason": "e-Stat のデータベースに2005年より後の県別の表が無い"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      2000,
      2005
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
