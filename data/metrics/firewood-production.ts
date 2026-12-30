import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const firewoodProduction: MetricConfig = {
  "key": "firewood-production",
  "title": "薪の生産量",
  "description": "1年間に生産された薪の量（層積）。",
  "note": "林野庁「特用林産基礎資料」の値。層積は、薪を積み上げた状態の体積。生産量の計上がない栃木・埼玉・大阪・長崎・宮崎は、順位に含まない。",
  "unit": "層積m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042794",
    "cdCat02": "1004",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "特用林産基礎資料",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042794"
  },
  "denominator": "none",
  "surveyId": "special-forest-products-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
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
  "isActive": true,
};
