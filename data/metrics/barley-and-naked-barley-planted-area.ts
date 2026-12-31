import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const barleyAndNakedBarleyPlantedArea: MetricConfig = {
  "key": "barley-and-naked-barley-planted-area",
  "title": "大麦・はだか麦の作付面積",
  "subtitle": "農業経営体の販売用",
  "description": "農家や法人が販売するために大麦 (二条大麦・六条大麦・はだか麦) を作付けした面積。",
  "note": "販売目的の作付けに限る。農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926017",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "010",
        "012",
        "014"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926017"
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
        "cdCat01": "008",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168841"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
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
