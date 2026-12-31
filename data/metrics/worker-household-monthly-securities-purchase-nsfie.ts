import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHouseholdMonthlySecuritiesPurchaseNsfie: MetricConfig = {
  "key": "worker-household-monthly-securities-purchase-nsfie",
  "title": "勤労者世帯の株や投資信託の購入額",
  "subtitle": "二人以上の勤労者世帯・1か月の平均",
  "description": "全国家計構造調査で、二人以上の勤労者世帯が1か月に支払った株式や投資信託などの有価証券の購入（1世帯当たりの平均）。",
  "note": "預け入れ・購入した総額で、引き出しや売却の額は差し引いていない。10月と11月の2か月の平均。標本調査。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "23000003",
    "cdCat04": "000",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040005"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
