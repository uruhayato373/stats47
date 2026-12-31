import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const partTimeArbeitEmployeeRatio: MetricConfig = {
  "key": "part-time-arbeit-employee-ratio",
  "title": "パート・アルバイト・契約社員などで働く人の割合",
  "subtitle": "雇用者に占める割合",
  "description": "役員を除く雇用者のうち、パート・アルバイトなど（派遣社員を除く非正規）が占める割合。",
  "note": "住んでいる県で数える。区分は「パート・アルバイト・その他」。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003450639",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "00",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "13"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003450639"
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
        "statsDataId": "0003174863",
        "cdCat05": "0000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0060"
          ],
          "denominatorCodes": [
            "0010"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003174863"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003052124",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "cdCat05": "000",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "006"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003052124"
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
