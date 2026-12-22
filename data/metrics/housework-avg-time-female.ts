import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const houseworkAvgTimeFemale: MetricConfig = {
  "key": "housework-avg-time-female",
  "title": "家事の平均時間",
  "subtitle": "女性・15歳以上の1日平均",
  "description": "社会生活基本調査による、15歳以上の女性の家事の総平均時間です。家事を行わなかった人も含む一週全体の1日当たり平均で、夫婦に限定した値ではありません。",
  "unit": "分",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010113",
    "cdCat01": "M240200",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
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
        "metric": "housework-avg-time-female-employed",
        "label": "有業者",
      },
      {
        "type": "series",
        "metric": "housework-avg-time-female-nonworking",
        "label": "無業者",
      },
    ],
  },
  "isActive": true,
};
