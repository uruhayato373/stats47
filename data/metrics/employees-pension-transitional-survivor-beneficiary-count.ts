import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employeesPensionTransitionalSurvivorBeneficiaryCount: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2006, "reason": "社会・人口統計体系の厚生年金保険・国民年金事業年報の項目のうち、この項目は 2006 年度までで終わっている" },
  "surveyScope": "not-applicable",
  "surveyScopeReason": "全国健康保険協会などの保険者が事業の実績を報告する業務の集計で、統計調査を原典としないため",
  "key": "employees-pension-transitional-survivor-beneficiary-count",
  "title": "厚生年金保険の通算遺族年金受給権者数",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J510305",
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
