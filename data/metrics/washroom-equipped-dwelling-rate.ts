import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const washroomEquippedDwellingRate: MetricConfig = {
  "key": "washroom-equipped-dwelling-rate",
  "title": "洗面所のある住宅の割合",
  "description": "住宅のうち、洗面所がある住宅の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003009591",
    "cdCat02": "00",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "13"
      ],
      "denominatorCodes": [
        "13",
        "14"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003009591"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083402",
        "cdCat01": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "012"
          ],
          "denominatorCodes": [
            "012",
            "013"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083402"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081654",
        "cdCat01": "00700",
        "cdCat02": "000",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "011"
          ],
          "denominatorCodes": [
            "011",
            "012"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081654"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1993
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000080628",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "010"
          ],
          "denominatorCodes": [
            "010",
            "011"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000080628"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "e-Stat のデータベースに2008年より後の同じ区分の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1993,
      1998,
      2003,
      2008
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
