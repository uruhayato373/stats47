import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeFarmEntityCultivatedLandShare: MetricConfig = {
  "key": "large-farm-entity-cultivated-land-share",
  "title": "10ha以上の経営体が耕す面積の割合",
  "description": "経営耕地のうち、10ヘクタール以上を耕す大規模な農業経営体が受け持つ面積の割合。農地がどれだけ大規模な担い手に集まっているかを示す。",
  "note": "農業経営体 (経営する耕地が30a以上などの基準を満たす農家や法人) の値。自給的な小さな農家は含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926015",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "010",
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
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926015"
  },
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001926015",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "025",
            "026",
            "027",
            "028",
            "029",
            "030"
          ],
          "denominatorCodes": [
            "016"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926015"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2005,
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061375",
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061375"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072853",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1010",
        "1011",
        "1012",
        "1013",
        "1014",
        "1015"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-13",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072853"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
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
