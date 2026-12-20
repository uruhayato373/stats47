import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const governmentManagedHealthInsuranceBenefitCaseCountDependents: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2006, "reason": "社会・人口統計体系の政府管掌健康保険の項目は 2006 年度までで終わっている (制度は 2008 年に全国健康保険協会管掌健康保険へ移った)" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "全国健康保険協会などの保険者が事業の実績を報告する業務の集計で、統計調査を原典としないため",
  "key": "government-managed-health-insurance-benefit-case-count-dependents",
  "title": "政府管掌健康保険給付件数",
  "subtitle": "被扶養者",
  "unit": "件",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J420402",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "件/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "件/100km²",
        "decimalPlaces": 2
      }
    ]
  }
};
