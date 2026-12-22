import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const selfStudyAvgTimeMale: MetricConfig = {
  "isActive": true,
  "key": "self-study-avg-time-male",
  "title": "学習・自己啓発・訓練の平均時間（学業以外）",
  "subtitle": "男性・10歳以上",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010113",
    "cdCat01": "M3401",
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
        "metric": "self-study-avg-time-male-employed",
        "label": "男性・有業者",
      },
      {
        "type": "series",
        "metric": "self-study-avg-time-male-nonworking",
        "label": "男性・無業者",
      },
      {
        "type": "series",
        "metric": "self-study-avg-time-female",
        "label": "女性",
      },
      {
        "type": "series",
        "metric": "self-study-avg-time-female-nonworking",
        "label": "女性・無業者",
      },
    ]
  }
};
