import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const riceMutualAidAreaDamageRate: MetricConfig = {
  "key": "rice-mutual-aid-area-damage-rate",
  "title": "水稲共済で共済金の対象になった面積の割合",
  "description": "水稲共済に加入している面積のうち、共済金の支払い対象になった面積の割合。",
  "note": "農作物共済（収穫量の減少などに共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004042253",
    "cdCat02": "1026",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004042253"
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
        "statsDataId": "0002124435",
        "cdCat02": "1026",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002124435"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421359",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "530"
          ],
          "denominatorCodes": [
            "120"
          ]
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421359"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2014, 2015, 2016],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356377",
        "cdCat02": "110",
        "cdCat03": "100",
        "cdCat04": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "530"
          ],
          "denominatorCodes": [
            "120"
          ]
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356377"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001794545",
        "cdCat02": "035",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "coverage": {
            "missing": [
              "高知県",
              "沖縄県"
            ]
          }
        },
        "displayName": "農作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001794545"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
