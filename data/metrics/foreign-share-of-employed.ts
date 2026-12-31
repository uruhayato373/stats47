import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const foreignShareOfEmployed: MetricConfig = {
  "key": "foreign-share-of-employed",
  "title": "就業者に占める外国人の割合",
  "description": "15歳以上の就業者のうち外国人が占める割合。",
  "note": "住んでいる県で数える。分母は国籍が不詳の人を含む就業者全体。国勢調査で把握できた外国人が対象。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450668",
    "cdCat01": "0",
    "cdCat03": "11",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450668"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003177901",
        "cdCat03": "0000",
        "cdCat05": "0020",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "0000"
          ],
          "denominatorCodes": [
            "0210"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003177901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052173",
        "cdCat01": "000",
        "cdCat03": "002",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "000"
          ],
          "denominatorCodes": [
            "090"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052173"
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
      2020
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
