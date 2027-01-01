import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jobWisherPartTimePreferenceRate: MetricConfig = {
  "key": "job-wisher-part-time-preference-rate",
  "title": "パート・アルバイトで働きたい人の割合",
  "description": "仕事をしていないが働きたい人のうち、希望する仕事の形が「パート・アルバイト」の人の割合。",
  "note": "就業構造基本調査(標本調査)の推計値。各年10月1日現在。分母は希望する形を答えた就業希望者。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008479",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008479"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003222837",
        "cdTab": "001-2017",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat03": "0",
        "cdCat04": "0",
        "axisRatio": {
          "axis": "cat05",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
            "7",
            "8"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003222837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003004562",
        "cdTab": "001",
        "cdCat01": "000",
        "cdCat03": "000",
        "cdCat04": "000",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003004562"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003086525",
        "cdCat01": "000",
        "cdCat02": "000",
        "cdCat03": "000",
        "cdTab": "022",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "002"
          ],
          "denominatorCodes": [
            "001",
            "002",
            "003",
            "004",
            "005",
            "006",
            "007",
            "008"
          ]
        },
        "displayName": "就業構造基本調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003086525"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2007,
      2012,
      2017,
      2022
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
