import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singleFatherHouseholdHomeOwnershipRate: MetricConfig = {
  "key": "single-father-household-home-ownership-rate",
  "title": "父子世帯の持ち家率",
  "description": "住宅に住む父子世帯のうち、持ち家に住む世帯の割合。",
  "note": "未婚・死別・離別の父と20歳未満の子だけの世帯が対象。祖父母などと同居する世帯は含まない。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066061",
    "cdTab": "2025_16",
    "cdCat01": "1",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "111"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066061"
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
        "statsDataId": "0003445240",
        "cdTab": "2020_16",
        "cdCat01": "1",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "111"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445240"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2020,
      2025
    ]
  },
  "yearFormat": "calendar",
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
