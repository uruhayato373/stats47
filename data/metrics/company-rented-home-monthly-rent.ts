import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const companyRentedHomeMonthlyRent: MetricConfig = {
  "key": "company-rented-home-monthly-rent",
  "title": "社宅・官舎の1か月の家賃",
  "description": "給与住宅 (社宅・公務員住宅など、勤務先が用意する借家) の1か月当たり家賃の平均。",
  "note": "家賃が0円の住宅を除いて平均した値のため、無償の社宅・官舎は入らない。標本調査の推計値で、該当する住宅が少ない県は誤差が大きい。",
  "unit": "円",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021479",
    "cdCat01": "14",
    "cdCat02": "2",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021479"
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
