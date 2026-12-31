import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryPlannedEquipmentInvestment: MetricConfig = {
  "key": "factory-planned-equipment-investment",
  "title": "新しく立地する工場の設備投資の予定額",
  "description": "1年間に土地を取得した工場が予定する設備投資の総額。",
  "note": "製造業と電気・ガス・熱供給業が、工場用に1000m²以上の土地を取得した場合を数える。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411453",
    "cdCat01": "100",
    "cdCat02": "150",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411453"
  },
  "denominator": "none",
  "surveyId": "factory-location-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2020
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
  "isActive": true
};
