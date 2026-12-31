import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignSuspectCasesDisposedCount: MetricConfig = {
  "isActive": true,
  "surveyScope": "not-applicable",
  "surveyScopeReason": "検察庁が事件の受理・処理を集計した業務統計で、統計調査を原典としないため",
  "key": "foreign-suspect-cases-disposed-count",
  "title": "外国人被疑事件既済人員",
  "unit": "人",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010111",
    "cdCat01": "K480301",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        2006,
        2007,
        2008,
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003274062",
        "cdCat01": "270",
        "areaAxis": {
          "scheme": "bureau",
          "axis": "area"
        },
        "displayName": "検察統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003274062"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた元の統計の表から補う"
    }
  ],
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "人/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
