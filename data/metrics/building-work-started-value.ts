import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const buildingWorkStartedValue: MetricConfig = {
  "key": "building-work-started-value",
  "title": "着工した建物の工事の工事費",
  "description": "その年度に着工した、住宅や事業所などの建物の工事の工事費の合計。",
  "note": "建築着工統計調査と建設工事受注動態統計調査をもとにした推計値で、毎年6月に過去3年分が見直される。",
  "unit": "百万円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003458561",
    "cdCat01": "110",
    "cdCat02": "100",
    "displayName": "建設総合統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003458561",
  },
  "denominator": "none",
  "surveyId": "comprehensive-construction-statistics",
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
