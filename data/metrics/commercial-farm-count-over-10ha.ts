import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commercialFarmCountOver10ha: MetricConfig = {
  "key": "commercial-farm-count-over-10ha",
  "title": "経営耕地が10ha以上の販売農家数",
  "description": "経営する耕地の面積が10ヘクタール以上ある販売農家の数。",
  "note": "販売農家は経営耕地30a以上、または年間の農産物販売金額50万円以上の農家。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003168871",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "011",
        "012",
        "013",
        "014",
        "015"
      ]
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003168871"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061414",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061414"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年より後の県別の販売農家の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015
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
