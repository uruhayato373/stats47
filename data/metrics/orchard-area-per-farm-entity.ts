import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const orchardAreaPerFarmEntity: MetricConfig = {
  "key": "orchard-area-per-farm-entity",
  "title": "1経営体当たりの樹園地の面積",
  "description": "樹園地を経営する農業経営体の、1経営体当たりの樹園地の面積。",
  "note": "農業構造動態調査は、農林業センサスの間の年に行う標本調査。果樹や茶などを育てる土地が対象。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004038505",
    "cdCat02": "1057",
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
        "cdCat02": "1057",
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
        "cdCat02": "1057",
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
        "cdCat02": "1057",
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
