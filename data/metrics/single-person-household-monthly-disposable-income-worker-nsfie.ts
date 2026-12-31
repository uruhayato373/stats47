import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singlePersonHouseholdMonthlyDisposableIncomeWorkerNsfie: MetricConfig = {
  "key": "single-person-household-monthly-disposable-income-worker-nsfie",
  "title": "一人暮らしで働く人の手取り月収",
  "subtitle": "単身の勤労者世帯・1か月の平均",
  "description": "全国家計構造調査で、働いて収入を得ている単身世帯の1か月の可処分所得（1世帯当たりの平均）。",
  "note": "10月と11月の2か月の平均で、年間の平均ではない。標本調査。学生の単身世帯などは調査の対象外があり、県ごとの世帯数が少ないため誤差が大きい。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040005",
    "cdTab": "01-2024",
    "cdCat01": "2",
    "cdCat02": "1",
    "cdCat03": "4",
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
        "cdCat01": "2",
        "cdCat02": "1",
        "cdCat03": "4",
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
    "colorScheme": "interpolateBlues",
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
