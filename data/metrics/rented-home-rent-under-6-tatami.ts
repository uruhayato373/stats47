import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const rentedHomeRentUnder6Tatami: MetricConfig = {
  "key": "rented-home-rent-under-6-tatami",
  "title": "居室の合計が6畳未満の借家の家賃",
  "description": "居住室の畳数の合計が6畳未満の借家の、1か月当たり家賃の平均。",
  "note": "家賃が0円の住宅を除いて平均した値。畳数は1部屋の広さではなく、住宅にある居住室の合計。標本調査の推計値で、該当する住宅が少ない県は誤差が大きい。",
  "unit": "円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021452",
    "cdCat01": "1",
    "cdCat02": "2",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021452"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
};
