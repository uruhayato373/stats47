import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lowestMonthlyMeanDailyMinTemperature: MetricConfig = {
  "isActive": true,
  "key": "lowest-monthly-mean-daily-min-temperature",
  "title": "最低気温",
  "subtitle": "日最低気温の月平均の最低値",
  "unit": "℃",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010202",
    "cdCat01": "#B02103",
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
    "normalizationOptions": []
  }
};
