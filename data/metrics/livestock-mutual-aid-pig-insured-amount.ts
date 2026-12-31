import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livestockMutualAidPigInsuredAmount: MetricConfig = {
  "key": "livestock-mutual-aid-pig-insured-amount",
  "title": "豚の死亡に備える家畜共済の補償の限度額",
  "description": "豚の死亡廃用共済で引き受けた補償の限度額（共済金額）の合計。",
  "note": "豚の死亡廃用は種豚と特定肉豚の合計、病気・けがは種豚のみ。家畜共済（家畜の死亡や病気・けがに共済金を支払う農業の公的な保険）の集計。加入した家畜だけが対象で、飼養頭数の全体ではない。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043464",
    "valueScale": 1e-8,
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1292",
        "1332"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "家畜共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043464"
  },
  "denominator": "none",
  "surveyId": "livestock-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002121793",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1292",
            "1332"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002121793"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2019,
    "to": 2020
  },
  "yearFormat": "fiscal",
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
