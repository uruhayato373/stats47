import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const poultryHygieneManagerCount: MetricConfig = {
  "key": "poultry-hygiene-manager-count",
  "title": "食鳥処理場の衛生管理者の数",
  "description": "食鳥処理場で衛生の管理にあたる人の数。",
  "note": "年度末の数。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003360890",
    "cdCat01": "100",
    "cdCat02": "100",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003360890"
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
