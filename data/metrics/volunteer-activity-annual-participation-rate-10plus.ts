import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const volunteerActivityAnnualParticipationRate10plus: MetricConfig = {
  "key": "volunteer-activity-annual-participation-rate-10plus",
  "title": "ボランティア活動の年間行動者率",
  "subtitle": "10歳以上",
  "description": "過去1年間に該当の活動をしたことのある人の割合",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010207",
    "cdCat01": "#G041011",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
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
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "volunteer-participation-rate-health",
        "label": "健康や医療サービス",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-elderly",
        "label": "高齢者を対象",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-disability",
        "label": "障害者を対象",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-children",
        "label": "子供を対象",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-sports-culture",
        "label": "スポーツ・文化・芸術・学術",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-community",
        "label": "まちづくり",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-safety",
        "label": "安全な生活",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-environment",
        "label": "自然や環境",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-disaster",
        "label": "災害",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-other",
        "label": "その他",
      },
      {
        "type": "series",
        "metric": "volunteer-participation-rate-international",
        "label": "国際協力",
      },
      {
        "type": "series",
        "metric": "volunteer-activity-annual-participation-rate-10plus-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "volunteer-activity-annual-participation-rate-10plus-female",
        "label": "女性",
      },
    ],
  },
  "isActive": true,
};
