import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ornamentalCabbageBeddingPlantShipment: MetricConfig = {
  "key": "ornamental-cabbage-bedding-plant-shipment",
  "title": "はぼたん(花壇用の苗)の出荷量",
  "description": "花壇に植えるはぼたんの苗の出荷量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "千本",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896287",
    "cdCat02": "001",
    "cdCat03": "003",
    "cdCat04": "010",
    "areaTables": "bedding-plants",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896287"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1985,
    "reason": "e-Stat の県ごとの累年の表に、1985年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1980,
      1981,
      1982,
      1985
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
