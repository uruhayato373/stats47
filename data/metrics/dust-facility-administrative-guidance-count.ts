import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dustFacilityAdministrativeGuidanceCount: MetricConfig = {
  "key": "dust-facility-administrative-guidance-count",
  "title": "行政指導を受けた、粉じんを出す施設の数",
  "description": "大気汚染防止法の一般粉じん発生施設に対して、自治体が行政指導した施設の数。",
  "note": "指導の多さは監視の手厚さにも左右される。",
  "unit": "施設",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003363355",
    "cdCat02": "170",
    "cdCat01": "500",
    "displayName": "大気汚染防止法施行状況",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003363355"
  },
  "denominator": "none",
  "surveyId": "air-pollution-control-law-status",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに2016年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2016
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
