import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicOutpatientReferralRate: MetricConfig = {
  "key": "clinic-outpatient-referral-rate",
  "title": "診療所の外来患者のうち紹介で来た人の割合",
  "description": "一般診療所の外来患者のうち、ほかの医療施設などから紹介されて受診した人の割合。",
  "note": "患者調査は抽出調査で、調査日の1日の患者から推計した値。施設の所在地で集計する。調査の年ごとに県の順位が大きく入れ替わる項目で、小さな差に意味は無い。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026098",
    "cdTab": "19",
    "cdCat02": "3",
    "cdCat04": "2",
    "axisRatio": {
      "axis": "cat03",
      "numeratorCodes": [
        "2"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026098"
  },
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128825",
        "cdTab": "19",
        "cdCat02": "3",
        "cdCat04": "2",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128825"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315917",
        "cdTab": "19",
        "cdCat02": "3",
        "cdCat04": "2",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315917"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002544",
        "cdTab": "19",
        "cdCat02": "3",
        "cdCat04": "2",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "2"
          ],
          "denominatorCodes": [
            "1"
          ]
        },
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002544"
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
