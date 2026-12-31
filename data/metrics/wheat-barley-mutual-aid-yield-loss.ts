import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const wheatBarleyMutualAidYieldLoss: MetricConfig = {
  "key": "wheat-barley-mutual-aid-yield-loss",
  "title": "麦共済の対象になった被害で減った収穫量",
  "description": "麦共済の支払い対象になった被害で減った収穫量。",
  "note": "農作物共済（収穫量の減少などに共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。麦は小麦・大麦・裸麦の合計。",
  "unit": "kg",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042255",
    "cdCat02": "1016",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042255"
  },
  "denominator": "none",
  "surveyId": "crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002124437",
        "cdCat02": "1016",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002124437"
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
