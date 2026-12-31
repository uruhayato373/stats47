import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const deadLivestockFacilityCount: MetricConfig = {
  "key": "dead-livestock-facility-count",
  "title": "死んだ家畜を処理する施設の数",
  "description": "死亡獣畜取扱場（解体・埋却・焼却の場所）の数。",
  "note": "年度末の数。",
  "unit": "施設",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003360896",
    "cdCat01": "100",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003360896"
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
