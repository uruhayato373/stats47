import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryContractCuttingToLeaveThinningArea: MetricConfig = {
  "key": "forestry-contract-cutting-to-leave-thinning-area",
  "title": "請け負った切り捨て間伐の面積",
  "description": "林業経営体が過去1年間に他から請け負って切った木を山に残す間伐をした面積。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。経営体の所在地で集計する。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926094",
    "cdCat02": "008",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926094"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072895",
    "cdCat02": "1008",
    "areaTables": "agri-census-2020-55",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072895"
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
        "statsDataId": "0003168897",
        "cdCat01": "008",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168897"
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
