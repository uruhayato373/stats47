import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageTimeSecondaryActivitiesNotEmployedMale: MetricConfig = {
  "isActive": true,
  "key": "average-time-secondary-activities-not-employed-male",
  "title": "2次活動の平均時間",
  "subtitle": "無業者・男性",
  "unit": "分",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010113",
    "cdCat01": "M200102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
