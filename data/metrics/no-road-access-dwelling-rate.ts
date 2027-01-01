import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const noRoadAccessDwellingRate: MetricConfig = {
  "key": "no-road-access-dwelling-rate",
  "title": "敷地が道路に接していない住宅の割合",
  "description": "住宅のうち、敷地がどの道路にも接していない住宅の割合。",
  "note": "住宅・土地統計調査は標本調査の推計値で、該当する戸数が少ない県は誤差が大きい。",
  "unit": "％",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004025592",
    "cdCat01": "00",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "0"
      ]
    },
    "displayName": "住宅・土地統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004025592"
  },
  "denominator": "none",
  "surveyId": "housing-land-survey",
  "supplementalSources": [
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003407835",
        "cdCat01": "00",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "0"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003407835"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003105851",
        "cdCat01": "00000",
        "cdCat02": "00000",
        "cdCat04": "00000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "00007"
          ],
          "denominatorCodes": [
            "00000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003105851"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003009962",
        "cdCat01": "00",
        "cdCat02": "00",
        "cdCat03": "00",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003009962"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000081819",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "008"
          ],
          "denominatorCodes": [
            "001"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000081819"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000083979",
        "cdCat01": "00700",
        "cdCat02": "000",
        "cdCat03": "000",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "007"
          ],
          "denominatorCodes": [
            "000"
          ]
        },
        "displayName": "住宅・土地統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000083979"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": ["prefecture", "city"],
  "years": {
    "years": [
      1998,
      2003,
      2008,
      2013,
      2018,
      2023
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
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
