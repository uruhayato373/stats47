import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHouseholdMonthlySocialInsuranceNsfie: MetricConfig = {
  "key": "worker-household-monthly-social-insurance-nsfie",
  "title": "勤労者世帯が払う社会保険料の額",
  "subtitle": "二人以上の勤労者世帯・1か月の平均",
  "description": "全国家計構造調査で、二人以上の勤労者世帯が1か月に支払った健康保険や厚生年金などの社会保険料（1世帯当たりの平均）。",
  "note": "払っていない世帯も含めた平均。10月と11月の2か月の平均で、賞与の月の分は含まない。標本調査。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "210200002",
    "cdCat04": "000",
    "displayName": "全国家計構造調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040005"
  },
  "denominator": "none",
  "surveyId": "national-household-survey",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003424741",
        "cdTab": "01-2019",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat03": "210200002",
        "cdCat04": "000",
        "displayName": "全国家計構造調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003424741"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2019,
      2024
    ]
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
