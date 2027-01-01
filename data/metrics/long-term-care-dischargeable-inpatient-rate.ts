import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const longTermCareDischargeableInpatientRate: MetricConfig = {
  "key": "long-term-care-dischargeable-inpatient-rate",
  "title": "療養病床で受け入れ先が整えば退院できる患者の割合",
  "description": "療養病床の入院患者のうち、受け入れ条件が整えば退院できる状態の人の割合。",
  "note": "病院の所在地で集計。調査日の1日の抽出調査。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026092",
    "cdTab": "55",
    "cdCat02": "05",
    "cdCat03": "04",
    "cdCat04": "1",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026092"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003315935",
        "cdTab": "55",
        "cdCat02": "05",
        "cdCat03": "04",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003315935"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003128879",
        "cdTab": "55",
        "cdCat02": "05",
        "cdCat03": "04",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003128879"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003072813",
        "cdTab": "55",
        "cdCat04": "05",
        "cdCat01": "04",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003072813"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004002726",
        "cdTab": "55",
        "cdCat02": "05",
        "cdCat03": "04",
        "cdCat04": "1",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "患者調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004002726"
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
