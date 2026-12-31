import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elderlyOnlyHouseholdRatio: MetricConfig = {
  "key": "elderly-only-household-ratio",
  "title": "高齢者だけで暮らす世帯の割合",
  "description": "一般世帯のうち、世帯員の全員が65歳以上の世帯が占める割合。",
  "note": "一般世帯が対象で、寮や病院などの施設等の世帯は含まない。一人暮らしの高齢者と高齢夫婦のいずれも含む。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065973",
    "cdTab": "2025_16",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "21"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065973"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445173",
        "cdTab": "2020_16",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "21"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445173"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003153461",
        "cdTab": "6",
        "cdCat01": "0000",
        "cdCat02": "00710",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003153461"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003038626",
        "cdTab": "6",
        "cdCat01": "00710",
        "cdCat02": "0010",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003038626"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2010,
      2015,
      2020,
      2025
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
