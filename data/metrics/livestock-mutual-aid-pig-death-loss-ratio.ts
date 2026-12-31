import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livestockMutualAidPigDeathLossRatio: MetricConfig = {
  "key": "livestock-mutual-aid-pig-death-loss-ratio",
  "title": "豚の死亡に備える家畜共済の補償額に対する支払額の割合",
  "description": "豚の死亡廃用共済で、補償の対象になった金額（経過金額）に対する支払共済金の割合。",
  "note": "豚の死亡廃用は種豚と特定肉豚の合計、病気・けがは種豚のみ。家畜共済（家畜の死亡や病気・けがに共済金を支払う農業の公的な保険）の集計。加入した家畜だけが対象で、飼養頭数の全体ではない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043474",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1109",
        "1124"
      ],
      "denominatorCodes": [
        "1110",
        "1125"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "家畜共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043474"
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
        "statsDataId": "0002121803",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "1109",
            "1124"
          ],
          "denominatorCodes": [
            "1110",
            "1125"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002121803"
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
    "colorScheme": "interpolateReds",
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
