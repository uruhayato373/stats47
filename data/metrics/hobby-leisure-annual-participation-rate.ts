import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hobbyLeisureAnnualParticipationRate: MetricConfig = {
  "isActive": true,
  "key": "hobby-leisure-annual-participation-rate",
  "title": "趣味・娯楽行動者率",
  "subtitle": "10歳以上",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010107",
    "cdCat01": "G6800",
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
        "metric": "hobby-leisure-annual-participation-rate-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "hobby-leisure-annual-participation-rate-female",
        "label": "女性",
      },
    ]
  }
};
