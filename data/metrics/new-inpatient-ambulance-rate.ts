import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const newInpatientAmbulanceRate: MetricConfig = {
  "key": "new-inpatient-ambulance-rate",
  "title": "新しく入院した患者のうち救急車で運ばれた人の割合",
  "description": "新しく入院した患者のうち、救急車で運ばれて入院した人の割合。",
  "note": "患者調査は抽出調査で、調査日の1日に受診した患者から推計した値。患者の住所がある都道府県で集計する。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026099",
    "cdTab": "18",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat05": "1",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "04"
      ],
      "denominatorCodes": [
        "01"
      ]
    },
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026099"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002545",
        "cdTab": "18",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat05": "1",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "04"
          ],
          "denominatorCodes": [
            "01"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002545"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315918",
        "cdTab": "18",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat05": "1",
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "04"
          ],
          "denominatorCodes": [
            "01"
          ]
        },
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315918"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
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
