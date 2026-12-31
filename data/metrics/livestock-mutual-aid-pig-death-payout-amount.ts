import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livestockMutualAidPigDeathPayoutAmount: MetricConfig = {
  "key": "livestock-mutual-aid-pig-death-payout-amount",
  "title": "豚の死亡などに支払われた家畜共済の共済金",
  "description": "豚の死亡や廃用に対して支払われた家畜共済の共済金の総額。",
  "note": "豚の死亡廃用は種豚と特定肉豚の合計、病気・けがは種豚のみ。家畜共済（家畜の死亡や病気・けがに共済金を支払う農業の公的な保険）の集計。加入した家畜だけが対象で、飼養頭数の全体ではない。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004043469",
    "valueScale": 1e-8,
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "1110",
        "1125"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "家畜共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004043469"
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
        "statsDataId": "0002121798",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "1110",
            "1125"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "家畜共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002121798"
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
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
