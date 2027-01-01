import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const readmissionWithin30daysRate: MetricConfig = {
  "key": "readmission-within-30days-rate",
  "title": "退院後30日以内に再び入院した患者の割合",
  "description": "退院した患者のうち、今回の入院の30日以内前にも同じ病院に入院していた人の割合。",
  "note": "患者の住所がある都道府県で集計。調査した年の9月の退院患者の抽出調査。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002559",
    "cdTab": "25",
    "cdCat03": "1",
    "cdCat04": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "02",
        "03",
        "04",
        "05"
      ],
      "denominatorCodes": [
        "01",
        "06"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002559"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026115",
        "cdTab": "25",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "02",
            "03",
            "04",
            "05"
          ],
          "denominatorCodes": [
            "01",
            "06"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026115"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003072832",
        "cdTab": "25",
        "cdCat01": "1",
        "cdCat02": "1",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "02",
            "03",
            "04",
            "05"
          ],
          "denominatorCodes": [
            "01",
            "06"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003072832"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128862",
        "cdTab": "25",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "02",
            "03",
            "04",
            "05"
          ],
          "denominatorCodes": [
            "01",
            "06"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128862"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315944",
        "cdTab": "25",
        "cdCat03": "1",
        "cdCat04": "1",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "02",
            "03",
            "04",
            "05"
          ],
          "denominatorCodes": [
            "01",
            "06"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315944"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "patient-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2014,
      2017,
      2020,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
