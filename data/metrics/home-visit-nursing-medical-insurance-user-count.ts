import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeVisitNursingMedicalInsuranceUserCount: MetricConfig = {
  "key": "home-visit-nursing-medical-insurance-user-count",
  "title": "医療保険で訪問看護を使う人の数",
  "subtitle": "訪問看護ステーションの利用者",
  "description": "訪問看護ステーションの訪問看護を、医療保険で使った人の数。",
  "note": "介護保険の訪問看護は含まない。調査した1か月に請求があった人を数えたもの。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026680",
    "cdCat01": "000",
    "cdCat02": "000000",
    "cdTab": "100",
    "displayName": "訪問看護療養費実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026680"
  },
  "denominator": "none",
  "surveyId": "home-visit-nursing-expense-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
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
