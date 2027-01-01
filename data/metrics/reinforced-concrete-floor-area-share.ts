import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const reinforcedConcreteFloorAreaShare: MetricConfig = {
  "key": "reinforced-concrete-floor-area-share",
  "title": "着工床面積に占める鉄筋コンクリート造の割合",
  "subtitle": "住宅を含む全建築物",
  "description": "着工したすべての建物の床面積のうち、鉄筋コンクリート造が占める割合。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119730",
    "cdTab": "13",
    "cdCat02": "11",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "14"
      ],
      "denominatorCodes": [
        "11"
      ]
    },
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119730"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "supplementalSources": [
    {
      "years": [
        1988,
        1989,
        1990,
        1991,
        1992,
        1993,
        1994,
        1995,
        1996,
        1997,
        1998,
        1999,
        2000,
        2001,
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119709",
        "cdTab": "13",
        "cdCat02": "11",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "14"
          ],
          "denominatorCodes": [
            "11"
          ]
        },
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119709"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003119768",
        "cdCat02": "11",
        "cdTab": "13",
        "axisRatio": {
          "axis": "cat01",
          "denominatorCodes": [
            "11"
          ],
          "numeratorCodes": [
            "14"
          ]
        },
        "displayName": "建築着工統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003119768"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1988,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
