import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const secondaryActivityAvgTimeMale: MetricConfig = {
  "isActive": true,
  "key": "secondary-activity-avg-time-male",
  "title": "2次活動の平均時間",
  "subtitle": "男性・10歳以上",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010113",
    "cdCat01": "M2001",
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
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-15-24",
        "label": "男性・15〜24歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-25-34",
        "label": "男性・25〜34歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-35-44",
        "label": "男性・35〜44歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-45-54",
        "label": "男性・45〜54歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-55-64",
        "label": "男性・55〜64歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-65-74",
        "label": "男性・65〜74歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-male-age-75plus",
        "label": "男性・75歳以上",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female",
        "label": "女性",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-15-24",
        "label": "女性・15〜24歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-25-34",
        "label": "女性・25〜34歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-35-44",
        "label": "女性・35〜44歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-45-54",
        "label": "女性・45〜54歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-55-64",
        "label": "女性・55〜64歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-65-74",
        "label": "女性・65〜74歳",
      },
      {
        "type": "series",
        "metric": "secondary-activity-avg-time-female-age-75plus",
        "label": "女性・75歳以上",
      },
    ]
  }
};
