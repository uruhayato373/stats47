import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mediaAnnualParticipationRate: MetricConfig = {
  "isActive": true,
  "key": "media-annual-participation-rate",
  "title": "テレビ・ラジオ・新聞・雑誌行動者率",
  "subtitle": "10歳以上",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010107",
    "cdCat01": "G6900",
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
    "colorScheme": "interpolatePurples",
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
        "metric": "media-annual-participation-rate-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "media-annual-participation-rate-female",
        "label": "女性",
      },
    ]
  }
};
