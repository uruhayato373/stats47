import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryFemaleDecisionParticipationShare: MetricConfig = {
  "key": "fishery-female-decision-participation-share",
  "title": "女性が経営の方針決めに加わる個人漁業経営体の割合",
  "description": "個人の漁業経営体のうち、経営主以外の女性が経営方針の決定に参画している割合。",
  "note": "海に面した39都道府県が対象。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002144847",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1003",
        "1005",
        "1007",
        "1009"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002144847"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001864247",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003",
            "005",
            "007",
            "009"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001864247"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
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
