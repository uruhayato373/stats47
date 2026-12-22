import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const population15plusEmploymentStructureSurvey: MetricConfig = {
  "isActive": true,
  "key": "population-15plus-employment-structure-survey",
  "title": "15歳以上人口",
  "subtitle": "就業構造基本調査結果",
  "unit": "千人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F1201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "千人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "千人/100km²",
        "decimalPlaces": 2
      },
      {
        "type": "series",
        "metric": "population-15plus-employment-structure-survey-male",
        "label": "男性",
      },
      {
        "type": "series",
        "metric": "population-15plus-employment-structure-survey-female",
        "label": "女性",
      },
    ]
  }
};
