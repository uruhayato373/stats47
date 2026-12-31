import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const soybeanMutualAidAmountDamageRate: MetricConfig = {
  "key": "soybean-mutual-aid-amount-damage-rate",
  "title": "大豆共済の補償額に対する支払額の割合",
  "description": "大豆共済の補償の限度額（共済金額）に対する、支払われた共済金の割合。",
  "note": "畑作物共済（大豆などの畑作物の収穫量の減少に共済金を支払う農業の公的な保険）の集計。産年（収穫の年）ごとの値で、大豆の共済を扱う県だけを含む。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001918650",
    "cdCat02": "017",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畑作物共済統計表",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001918650"
  },
  "denominator": "none",
  "surveyId": "field-crop-mutual-aid-statistics",
  "supplementalSources": [
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003366402",
        "cdCat02": "130",
        "cdCat03": "100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "400"
          ],
          "denominatorCodes": [
            "180"
          ]
        },
        "displayName": "畑作物共済統計表",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003366402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "2019年産以降の大豆の引受と被害の表は、県の合計と引受方式ごとの行が同じ分類に並び、県の合計だけを指定できない。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
      2018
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
