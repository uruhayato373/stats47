import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lilyBulbShipment: MetricConfig = {
  "key": "lily-bulb-shipment",
  "title": "ゆりの球根の出荷量",
  "description": "植え付け用のゆりの球根の出荷量。",
  "note": "値が無い県は、該当が無いか公表されていない。",
  "unit": "千球",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001896173",
    "cdCat02": "003",
    "cdCat03": "002",
    "areaTables": "flower-bulbs",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001896173"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "seriesEnd": {
    "lastYear": 1988,
    "reason": "e-Stat の県ごとの累年の表に、1988年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1977,
      1980,
      1981,
      1988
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
