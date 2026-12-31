import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const protectedHorticultureFacilityArea: MetricConfig = {
  "key": "protected-horticulture-facility-area",
  "title": "農業用のハウスや温室の面積",
  "description": "農業経営体が作物の栽培に使うビニールハウスやガラス室の面積。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "a",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926014",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926014"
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
        "statsDataId": "0003168860",
        "cdCat01": "002",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168860"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061374",
        "cdCat01": "002",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061374"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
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
