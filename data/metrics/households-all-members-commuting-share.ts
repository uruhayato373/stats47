import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const householdsAllMembersCommutingShare: MetricConfig = {
  "key": "households-all-members-commuting-share",
  "title": "全員が通勤・通学する世帯の割合",
  "description": "住宅に住む一般世帯のうち、世帯の全員が通勤者か通学者である世帯の割合。",
  "note": "住宅に住む一般世帯が対象で、一人暮らしの通勤者・通学者の世帯も含む。自宅で働く人は通勤者に含まない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003454520",
    "cdCat01": "1",
    "cdCat02": "0",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "1"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003454520"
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
        "statsDataId": "0003193880",
        "cdTab": "530",
        "cdCat01": "00710",
        "cdCat02": "0000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "0010"
          ],
          "denominatorCodes": [
            "0000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003193880"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003067236",
        "cdTab": "530",
        "cdCat01": "00710",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "001"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003067236"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1995,
        2000,
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003408089",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "110"
          ],
          "denominatorCodes": [
            "100"
          ]
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003408089"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1995,
      2000,
      2005,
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
