import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaLowTemperatureWarehouseCapacity: MetricConfig = {
  "key": "ja-low-temperature-warehouse-capacity",
  "title": "農協の低温倉庫の収容力",
  "description": "総合農協が持つ農業倉庫のうち、温度を低く保つ低温倉庫の標準的な収容力。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388343",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "cdCat01": "110",
    "cdCat02": "120",
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388343"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat の累年表にある県別の値が2006年度までで、後の年の県別の値は収録していない。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
  },
  "yearFormat": "fiscal",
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
