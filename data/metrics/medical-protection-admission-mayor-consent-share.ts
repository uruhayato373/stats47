import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medicalProtectionAdmissionMayorConsentShare: MetricConfig = {
  "key": "medical-protection-admission-mayor-consent-share",
  "title": "医療保護入院のうち市区町村長が同意した割合",
  "description": "医療保護入院の届出のうち、家族などがいないか意思を示せず、市区町村長が同意した割合。",
  "note": "1年度の届出の集計。政令指定都市の分を含む。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004066798",
    "cdTab": "0480",
    "cdCat01": "100",
    "cdCat02": "100",
    "cdCat03": "100",
    "axisRatio": {
      "axis": "cat04",
      "numeratorCodes": [
        "180"
      ],
      "denominatorCodes": [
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
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "180"
          ],
          "denominatorCodes": [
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
        "axisRatio": {
          "axis": "cat04",
          "numeratorCodes": [
            "180"
          ],
          "denominatorCodes": [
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
