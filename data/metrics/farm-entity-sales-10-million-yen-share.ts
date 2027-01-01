import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmEntitySales10MillionYenShare: MetricConfig = {
  "key": "farm-entity-sales-10-million-yen-share",
  "title": "販売額1000万円以上の農業経営体の割合",
  "description": "農業経営体のうち、1年間の農産物の販売金額が1000万円以上のものの割合。",
  "note": "農業経営体は、経営耕地が30a以上の世帯や法人など、一定の規模以上で農業をするか農作業を請け負うもの。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926008",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "008",
        "009",
        "010",
        "011",
        "012",
        "013",
        "014"
      ],
      "denominatorCodes": [
        "001"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926008"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072848",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1008",
        "1009",
        "1010",
        "1011",
        "1012",
        "1013",
        "1014"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-08",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072848"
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
        "statsDataId": "0003156141",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003156141"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061369",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061369",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "010",
            "011",
            "012",
            "013",
            "014",
            "015",
            "016",
            "017"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
