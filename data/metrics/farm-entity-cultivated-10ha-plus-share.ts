import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const farmEntityCultivated10haPlusShare: MetricConfig = {
  "key": "farm-entity-cultivated-10ha-plus-share",
  "title": "耕地が10ha以上の農業経営体の割合",
  "description": "10ヘクタール以上の耕地を持つ大規模な農業経営体が占める割合。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926006",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "011",
        "012",
        "013",
        "014",
        "015",
        "016"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926006"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072847",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011",
        "1012",
        "1013",
        "1014",
        "1015",
        "1016"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-07",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072847"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2010,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003156140",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "011",
            "012",
            "013",
            "014",
            "015"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003156140"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061367",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "013",
            "014",
            "015",
            "016",
            "017",
            "018",
            "019",
            "020"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061367"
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
