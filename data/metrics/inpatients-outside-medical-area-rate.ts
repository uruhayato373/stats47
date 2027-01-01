import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inpatientsOutsideMedicalAreaRate: MetricConfig = {
  "key": "inpatients-outside-medical-area-rate",
  "title": "住んでいる医療圏の外の病院に入院する患者の割合",
  "description": "病院を退院した患者のうち、住所のある二次医療圏の外の病院に入院していた人の割合。",
  "note": "患者の住所がある都道府県で集計。二次医療圏は、入院医療をまかなう単位として都道府県が定める区域で、県ごとに分け方の細かさが違う。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026119",
    "cdTab": "48",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "03"
      ],
      "denominatorCodes": [
        "01"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026119"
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
        "statsDataId": "0004002563",
        "cdTab": "48",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03"
          ],
          "denominatorCodes": [
            "01"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315948",
        "cdTab": "48",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03"
          ],
          "denominatorCodes": [
            "01"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315948"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128863",
        "cdTab": "48",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "03"
          ],
          "denominatorCodes": [
            "01"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128863"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003072773",
        "cdTab": "48",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "03"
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
        "url": "https://www.e-stat.go.jp/dbview?sid=0003072773"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
