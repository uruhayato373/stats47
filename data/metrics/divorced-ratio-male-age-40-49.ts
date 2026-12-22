import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const divorcedRatioMaleAge4049: MetricConfig = {
  "isActive": true,
  "key": "divorced-ratio-male-age-40-49",
  "title": "離別者割合",
  "subtitle": "男性・40〜49歳",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A0440501",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "divorced-ratio-male-age-50-59",
        "label": "男性・50〜59歳",
      },
      {
        "type": "series",
        "metric": "divorced-ratio-female-age-40-49",
        "label": "女性・40〜49歳",
      },
      {
        "type": "series",
        "metric": "divorced-ratio-female-age-50-59",
        "label": "女性・50〜59歳",
      },
    ]
  }
};
