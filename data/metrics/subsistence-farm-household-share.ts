import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const subsistenceFarmHouseholdShare: MetricConfig = {
  "key": "subsistence-farm-household-share",
  "title": "自給的農家の割合",
  "description": "農家のうち、経営耕地が30a未満で販売金額が年50万円未満の自給的農家の割合。",
  "note": "農家は経営耕地が10a以上か、農産物の販売金額が年15万円以上の世帯。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926096",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "003"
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
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926096"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072896",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1003"
      ],
      "denominatorCodes": [
        "1001"
      ]
    },
    "areaTables": "agri-census-2020-56",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072896"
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
        "statsDataId": "0003168859",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "005"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168859"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003061407",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "003"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003061407"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003278839",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "150"
          ],
          "denominatorCodes": [
            "110"
          ]
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003278839"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "areaRemap": "single-prefecture-region"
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
