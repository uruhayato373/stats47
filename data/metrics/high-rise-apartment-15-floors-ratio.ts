import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const highRiseApartment15FloorsRatio: MetricConfig = {
  "key": "high-rise-apartment-15-floors-ratio",
  "title": "15階建て以上の共同住宅の割合",
  "description": "非木造の共同住宅の戸数のうち、15階建て以上の建物にある住宅の割合。",
  "note": "木造の共同住宅は分母に含まない。秋田県・奈良県・徳島県は、該当する住宅が無かったか数字が得られず、値が無い。標本調査の推計値で、該当する住宅が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004021564",
    "cdCat01": "0",
    "cdCat03": "0",
    "cdCat04": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "12"
      ],
      "denominatorCodes": [
        "00"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004021564"
  },
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003356553",
        "cdTab": "10-2018",
        "cdCat01": "0",
        "cdCat03": "0",
        "cdCat04": "00",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "12"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003356553"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105196",
        "cdTab": "39",
        "cdCat01": "00005",
        "cdCat03": "00000",
        "cdCat05": "00000",
        "cdCat07": "00001",
        "cdCat08": "00000",
        "axisRatio": {
          "axis": "cat06",
          "numeratorCodes": [
            "00019"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105196"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009905",
        "cdTab": "39",
        "cdCat01": "00",
        "cdCat04": "00",
        "cdCat06": "00",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "15"
          ],
          "denominatorCodes": [
            "00"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009905"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2013,
      2018,
      2023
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
  "isActive": true,
};
