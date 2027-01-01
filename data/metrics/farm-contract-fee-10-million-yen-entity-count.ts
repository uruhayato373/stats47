import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmContractFee10MillionYenEntityCount: MetricConfig = {
  "key": "farm-contract-fee-10-million-yen-entity-count",
  "title": "農作業の請け負いで年1000万円以上を得る経営体の数",
  "description": "農業経営体のうち、農作業の受託料金の収入が1年間に1000万円以上のものの数。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926057",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "008",
        "009",
        "010",
        "011",
        "012",
        "013",
        "014"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926057"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168887",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168887"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2005, 2010],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061382",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061382"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
