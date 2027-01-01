import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const firstVisitTreatmentRate: MetricConfig = {
  "key": "first-visit-treatment-rate",
  "title": "人口10万人当たりの初診の患者数",
  "description": "調査日に外来で初診を受けた患者の数を、人口10万人あたりで示した値。",
  "note": "病院、一般診療所、歯科診療所の合計。患者調査は抽出調査で、調査日の1日に受診した患者から推計した値。患者の住所がある都道府県で集計する。",
  "unit": "人（人口10万対）",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026106",
    "cdTab": "9",
    "cdCat01": "1",
    "cdCat02": "1",
    "cdCat04": "8",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026106"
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
        "statsDataId": "0004002550",
        "cdTab": "9",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat04": "8",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002550"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315937",
        "cdTab": "9",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat04": "8",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315937"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128843",
        "cdTab": "9",
        "cdCat01": "1",
        "cdCat02": "1",
        "cdCat04": "8",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128843"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003072790",
        "cdTab": "9",
        "cdCat02": "1",
        "cdCat01": "8",
        "cdCat03": "1",
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003072790"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003027501",
        "cdTab": "9",
        "cdCat01": "8",
        "cdCat03": "1",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003027501"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
