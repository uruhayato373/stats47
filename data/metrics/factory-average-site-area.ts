import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryAverageSiteArea: MetricConfig = {
  "key": "factory-average-site-area",
  "title": "工場立地1件あたりの敷地面積",
  "description": "1年間の工場立地で取得した用地の1件あたりの面積。",
  "note": "立地が無い県は0になる。製造業と電気・ガス・熱供給業が、工場用に1000m²以上の土地を取得した場合を数える。",
  "unit": "千m²",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411466",
    "cdTab": "160",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "工場立地動向調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411466"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
