import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highestMonthlyMeanDailyMaxTemperature: MetricConfig = {
  "isActive": true,
  "key": "highest-monthly-mean-daily-max-temperature",
  "title": "最高気温",
  "subtitle": "日最高気温の月平均の最高値",
  "unit": "℃",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010202",
    "cdCat01": "#B02102",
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
