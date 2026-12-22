import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const primaryActivityAvgTimeFemale: MetricConfig = {
  "key": "primary-activity-avg-time-female",
  "title": "1次活動の平均時間",
  "subtitle": "女性",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010213",
    "cdCat01": "#M01102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      1976,
      1981,
      1986,
      1991,
      1996,
      2001,
      2006,
      2011,
      2016,
      2021,
    ],
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    "isReversed": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-15-24",
        "label": "15〜24歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-25-34",
        "label": "25〜34歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-35-44",
        "label": "35〜44歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-45-54",
        "label": "45〜54歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-55-64",
        "label": "55〜64歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-65-74",
        "label": "65〜74歳",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-age-75plus",
        "label": "75歳以上",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-employed",
        "label": "有業者",
      },
      {
        "type": "series",
        "metric": "primary-activity-avg-time-female-nonworking",
        "label": "無業者",
      },
    ],
  },
  "isActive": true,
};
