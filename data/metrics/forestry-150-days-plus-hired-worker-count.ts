import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestry150DaysPlusHiredWorkerCount: MetricConfig = {
  "key": "forestry-150-days-plus-hired-worker-count",
  "title": "年150日以上林業で雇われる人の数",
  "description": "林業経営体に雇われ、年に150日以上林業に従事した人の数。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926090",
    "cdCat02": "010",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926090"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072893",
    "cdCat02": "1010",
    "areaTables": "agri-census-2020-53",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072893"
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
        "statsDataId": "0003168896",
        "cdCat01": "010",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168896"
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
