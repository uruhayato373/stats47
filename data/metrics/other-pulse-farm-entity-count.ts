import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherPulseFarmEntityCount: MetricConfig = {
  "key": "other-pulse-farm-entity-count",
  "title": "いんげん豆などの豆類を作る農業経営体の数",
  "description": "販売するために大豆と小豆を除く豆類を作る農家や法人の数。",
  "note": "販売目的の作付けに限る。農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926018",
    "cdCat02": "009",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926018"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072856",
    "cdCat02": "1009",
    "areaTables": "agri-census-2020-16",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072856"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2010,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168841",
        "cdCat01": "021",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168841"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
