import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const enrolledInSchoolShareAge2024: MetricConfig = {
  "key": "enrolled-in-school-share-age-20-24",
  "title": "20〜24歳の在学者の割合",
  "description": "20〜24歳の人のうち、学校に在学している人の割合。",
  "note": "ふだん住んでいる県で数えるため、大学が多い県ほど高くなる。在学しているかが分からない人は分母に含まない。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450543",
    "cdCat01": "0",
    "cdCat02": "02",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450543"
  },
  "denominator": "none",
  "surveyId": "census",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052134",
        "cdCat01": "00710",
        "cdCat02": "000",
        "cdCat03": "204",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "001",
            "007",
            "008"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052134"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000033151",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "002",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "001",
            "006",
            "007"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033151"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2000,
      2010,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
