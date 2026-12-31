import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryProductionBaseLocationCount: MetricConfig = {
  "key": "factory-production-base-location-count",
  "title": "製造の拠点となる工場の立地件数",
  "description": "1年間の工場立地のうち、製造の拠点となる工場の件数。",
  "note": "製造業と電気・ガス・熱供給業が、工場用に1000m²以上の土地を取得した場合を数える。",
  "unit": "件",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411508",
    "cdTab": "100",
    "cdCat01": "120",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411508"
  },
  "denominator": "none",
  "surveyId": "factory-location-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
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
