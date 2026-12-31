import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriResearchInstituteCompetitiveFunds: MetricConfig = {
  "key": "agri-research-institute-competitive-funds",
  "title": "農林水産の試験研究機関の競争的研究資金",
  "description": "都道府県の農林水産の試験研究機関が獲得した競争的研究資金の合計。",
  "note": "都道府県が設置する農林水産の試験研究機関の分。国や大学の研究機関は含まない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001910051",
    "valueScale": 0.001,
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林水産関係試験研究機関基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001910051"
  },
  "denominator": "none",
  "surveyId": "agricultural-research-institute-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
