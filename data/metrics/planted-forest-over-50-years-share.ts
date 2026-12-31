import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const plantedForestOver50YearsShare: MetricConfig = {
  "key": "planted-forest-over-50-years-share",
  "title": "人工林のうち50年生を超える割合",
  "description": "人工林の面積のうち、植えてから50年を超える（11齢級以上の）森林の割合。",
  "note": "森林法にもとづく森林計画の対象の森林の値（令和4年3月31日現在）。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066515",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011",
        "1012",
        "1013",
        "1014",
        "1015",
        "1016",
        "1017",
        "1018",
        "1019",
        "1020",
        "1021"
      ],
      "denominatorCodes": [
        "1022"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "森林資源の現況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066515"
  },
  "denominator": "none",
  "surveyId": "forest-resources-status",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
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
