import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const permittedLivestockShedCount: MetricConfig = {
  "key": "permitted-livestock-shed-count",
  "title": "許可が必要な地域にある畜舎・鶏舎の数",
  "description": "指定された区域で家畜を飼うために許可を受けた畜舎などの数。",
  "note": "区域の指定の広さが自治体で違うため、飼っている家畜の多さとは一致しない。",
  "unit": "施設",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003364030",
    "cdCat01": "100",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003364030"
  },
  "denominator": "none",
  "surveyId": "meat-inspection-survey",
  "seriesEnd": {
    "lastYear": 2017,
    "reason": "e-Stat のデータベースに2017年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2017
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
