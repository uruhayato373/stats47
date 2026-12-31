import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const meanAgeOfHouseholdHeadPrivateRented: MetricConfig = {
  "key": "mean-age-of-household-head-private-rented",
  "title": "民間賃貸に住む世帯の家計を支える人の平均年齢",
  "description": "住宅・土地統計調査の民営借家に住む主世帯について、家計を主に支える人の年齢を平均した値。",
  "note": "標本調査の推計値。年齢が分からない世帯は除く。",
  "unit": "歳",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021678",
    "cdCat01": "23",
    "cdCat02": "0",
    "cdCat03": "0",
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021678"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003355557",
        "cdCat01": "1",
        "cdCat02": "230",
        "cdCat03": "0",
        "cdCat04": "0",
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003355557"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2018,
      2023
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
