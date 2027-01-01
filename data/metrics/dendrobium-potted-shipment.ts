import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dendrobiumPottedShipment: MetricConfig = {
  "key": "dendrobium-potted-shipment",
  "title": "デンドロビウム(鉢植え)の出荷量",
  "description": "鉢植えのデンドロビウムの出荷量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "千鉢",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896230",
    "cdCat02": "001",
    "cdCat03": "003",
    "cdCat04": "010",
    "areaTables": "potted-flowers",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896230"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1993,
    "reason": "e-Stat の県ごとの累年の表に、1993年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1990,
      1991,
      1993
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
