import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryGearRestrictionMeasureCount: MetricConfig = {
  "key": "fishery-gear-restriction-measure-count",
  "title": "漁の道具を制限する取組の件数",
  "description": "網の目の大きさなど、漁具を規制して水産資源を管理する取組の数。",
  "note": "海に面した39都道府県が対象。漁業者らの取組の件数を数えた。",
  "unit": "件",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002145449",
    "cdCat02": "1010",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name",
      "coverage": "coastal"
    },
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002145449"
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
        "statsDataId": "0001828557",
        "cdCat02": "010",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": "coastal"
        },
        "displayName": "漁業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001828557"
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
