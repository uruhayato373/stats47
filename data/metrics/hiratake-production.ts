import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hiratakeProduction: MetricConfig = {
  "key": "hiratake-production",
  "title": "ひらたけの生産量",
  "description": "1年間に生産されたひらたけの重さ。",
  "note": "林野庁「特用林産基礎資料」の値。生産者が特定されるため公表されない北海道・東京・富山・滋賀・佐賀・大分・宮崎と、生産量の計上がない青森・大阪・奈良・長崎・沖縄は、順位に含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017082",
    "cdCat02": "1009",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017082"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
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
  "isActive": true,
};
