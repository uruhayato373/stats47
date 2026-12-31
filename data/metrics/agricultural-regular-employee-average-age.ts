import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agriculturalRegularEmployeeAverageAge: MetricConfig = {
  "key": "agricultural-regular-employee-average-age",
  "title": "農業で常に雇われている人の平均年齢",
  "description": "農業経営体が年間を通して雇っている人 (常雇い) の平均年齢。",
  "note": "農業構造動態調査は、農林業センサスの間の年に行う標本調査。",
  "unit": "歳",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038505",
    "cdCat02": "1100",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農業構造動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004038505"
  },
  "denominator": "none",
  "surveyId": "agricultural-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002112047",
        "cdCat02": "1100",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業構造動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002112047"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002063486",
        "cdCat02": "1100",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業構造動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002063486"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002001878",
        "cdCat02": "1100",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農業構造動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002001878"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2024
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
