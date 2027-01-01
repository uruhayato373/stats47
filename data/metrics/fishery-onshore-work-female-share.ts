import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryOnshoreWorkFemaleShare: MetricConfig = {
  "key": "fishery-onshore-work-female-share",
  "title": "漁業の陸上作業で働く人に占める女性の割合",
  "description": "陸上作業の最盛期の従事者のうち、女性が占める割合。",
  "note": "海に面した39都道府県が対象。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004031143",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1016"
      ],
      "denominatorCodes": [
        "1014"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004031143"
  },
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122639",
        "cdCat02": "11",
        "cdCat03": "12",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "41"
          ],
          "denominatorCodes": [
            "11"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122639"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003121802",
        "cdCat02": "11",
        "cdCat03": "12",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "41"
          ],
          "denominatorCodes": [
            "11"
          ]
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003121802"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "fishery-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
      2023
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
