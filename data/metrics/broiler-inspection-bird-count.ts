import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const broilerInspectionBirdCount: MetricConfig = {
  "key": "broiler-inspection-bird-count",
  "title": "食鳥検査を受けた若鶏（ブロイラー）の羽数",
  "description": "食肉にする前の検査を受けたブロイラーの数。",
  "note": "小規模の認定処理場の分は含まない。処理場のある県で数える。",
  "unit": "羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003360892",
    "cdCat01": "110",
    "displayName": "食肉検査等情報還元調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003360892"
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
