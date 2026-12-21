import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fireDispatchCountStormFlood: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2007, "reason": "社会・人口統計体系に収録された消防年報の風水害の出動回数は 2007 年までで終わっている" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "消防庁が消防機関の現況報告を集計した行政業務報告で、統計調査を原典としないため",
  "key": "fire-dispatch-count-storm-flood",
  "title": "消防機関出動回数",
  "subtitle": "風水害",
  "unit": "回",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K120202",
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
        "unit": "回/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "回/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
