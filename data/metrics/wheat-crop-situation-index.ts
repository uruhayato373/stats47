import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wheatCropSituationIndex: MetricConfig = {
  "key": "wheat-crop-situation-index",
  "title": "小麦の作況指数",
  "description": "その年の小麦の10a当たり収量を、平年を100として表した指数。",
  "note": "100を下回ると平年より不作。",
  "unit": "指数",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001999472",
    "cdCat02": "1004",
    "areaTables": "crop-harvest-wheat",
    "displayName": "作物統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001999472"
  },
  "denominator": "none",
  "surveyId": "crop-statistics",
  "entities": [
    "prefecture"
  ],
  "supplementalSources": [
    {
      "years": [1994, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "農林水産省「作物統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00500221",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "from": 1958,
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
