import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const workerHouseholdMonthlyDepositSavingsNsfie: MetricConfig = {
  "key": "worker-household-monthly-deposit-savings-nsfie",
  "title": "勤労者世帯の預貯金への預け入れ額",
  "subtitle": "二人以上の勤労者世帯・1か月の平均",
  "description": "全国家計構造調査で、二人以上の勤労者世帯が1か月に支払った預貯金の預け入れ（1世帯当たりの平均）。",
  "note": "預け入れ・購入した総額で、引き出しや売却の額は差し引いていない。10月と11月の2か月の平均。標本調査。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat03": "23000001",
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
        "cdCat03": "23000001",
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
