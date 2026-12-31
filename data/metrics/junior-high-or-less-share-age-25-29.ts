import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighOrLessShareAge2529: MetricConfig = {
  "key": "junior-high-or-less-share-age-25-29",
  "title": "20代後半の中学卒以下の割合",
  "description": "25〜29歳の卒業者のうち、最終卒業学校が小学校か中学校の人の割合。",
  "note": "分母は最終卒業学校が分かる卒業者。在学者、未就学者、最終卒業学校が分からない人は含まない。2020年は分からない人が都市部を中心に多い。高校を中途退学した人は中学校卒に数える。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450543",
    "cdCat01": "0",
    "cdCat02": "03",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "11",
        "12"
      ],
      "denominatorCodes": [
        "11",
        "12",
        "13",
        "14",
        "15",
        "16"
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
        "cdCat03": "205",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "003",
            "004",
            "005"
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
        "cdCat04": "003",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "002",
            "003",
            "004",
            "005"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000033151"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": ["prefecture", "city"],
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
