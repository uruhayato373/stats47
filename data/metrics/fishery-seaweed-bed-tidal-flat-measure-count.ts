import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisherySeaweedBedTidalFlatMeasureCount: MetricConfig = {
  "key": "fishery-seaweed-bed-tidal-flat-measure-count",
  "title": "藻場や干潟を守る取組の件数",
  "description": "漁場の保全として、藻場や干潟の維持管理を行う取組の数。",
  "note": "海に面した39都道府県が対象。漁業者らの取組の件数を数えた。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002145447",
    "cdCat02": "1003",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002145447"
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
        "statsDataId": "0001828556",
        "cdCat02": "003",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001828556"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
