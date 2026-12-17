import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const youngPopulationIndex: MetricConfig = {
  "key": "young-population-index",
  "title": "年少人口指数",
  "description": "15歳未満人口を15～64歳人口で除し、100を掛けた指数です。",
  "unit": "指数",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A03401",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1975,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065933",
        "cdTab": "2025_42",
        "cdCat01": "0",
        "cdCat02": "0",
        "axisRatio": { "axis": "cat03", "numeratorCodes": ["1"], "denominatorCodes": ["2"] },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065933",
      },
      "reason": "社会・人口統計体系が2022年で止まっているため、令和7年国勢調査の原数値（年齢不詳を除く3区分の割合）の比から作る。2023・2024年は持たない",
    },
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true,
  "subtitle": "15～64歳人口100人当たり",
  "denominator": { "kind": "population", "per": 100, "scope": "15～64歳" },
};
