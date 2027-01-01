import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalProtectionAdmissionCount: MetricConfig = {
  "key": "medical-protection-admission-count",
  "title": "医療保護入院の届出数",
  "description": "本人の同意が得られないときに、家族などの同意で精神科に入院した届出の数。",
  "note": "1年度の届出の数で、同じ人が2回入院すれば2件と数える。精神保健指定医の診察による入院の届出。政令指定都市の分を含む。",
  "unit": "件",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066798",
    "cdTab": "0480",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat03": "100",
    "axisSum": {
      "axis": "cat04",
      "codes": [
        "130",
        "140",
        "150",
        "160",
        "170",
        "180"
      ]
    },
    "displayName": "衛生行政報告例",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004066798"
  },
  "denominator": "none",
  "surveyId": "health-admin-report",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048140",
        "cdTab": "0480",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "100",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "130",
            "140",
            "150",
            "160",
            "170",
            "180"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048140"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004026965",
        "cdTab": "0480",
        "cdCat01": "100",
        "cdCat02": "100",
        "cdCat03": "100",
        "axisSum": {
          "axis": "cat04",
          "codes": [
            "130",
            "140",
            "150",
            "160",
            "170",
            "180"
          ]
        },
        "displayName": "衛生行政報告例",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004026965"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2022
  },
  "yearFormat": "fiscal",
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
