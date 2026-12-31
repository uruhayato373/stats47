import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmRelatedBusinessWorker60DaysCount: MetricConfig = {
  "key": "farm-related-business-worker-60-days-count",
  "title": "加工や直売の仕事に年60日以上就く農家世帯員と役員の数",
  "description": "農業経営体の世帯員や役員のうち、農産物の加工や直売などの関連事業に1年間で60日以上従事した人の数。",
  "note": "農業経営体の世帯員と、法人などの役員・構成員（経営主を含む）を数える。雇われて働く人は含まない。",
  "unit": "人",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926046",
    "cdCat02": "001",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926046"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
