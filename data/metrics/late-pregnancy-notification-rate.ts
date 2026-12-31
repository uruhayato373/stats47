import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const latePregnancyNotificationRate: MetricConfig = {
  "key": "late-pregnancy-notification-rate",
  "title": "妊娠20週以降に妊娠を届け出た人の割合",
  "description": "市区町村への妊娠届出者のうち、妊娠満20週以降（分娩後を含む）に届け出た人の割合。",
  "note": "年度ごとの集計。分母は妊娠週数が不詳の届出を除く。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004065622",
    "cdTab": "470",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "130",
        "140",
        "150"
      ],
      "denominatorCodes": [
        "110",
        "120",
        "130",
        "140",
        "150"
      ]
    },
    "displayName": "地域保健・健康増進事業報告",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065622"
  },
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004044989",
        "cdTab": "470",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "130",
            "140",
            "150"
          ],
          "denominatorCodes": [
            "110",
            "120",
            "130",
            "140",
            "150"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004044989"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004027754",
        "cdTab": "470",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "130",
            "140",
            "150"
          ],
          "denominatorCodes": [
            "110",
            "120",
            "130",
            "140",
            "150"
          ]
        },
        "displayName": "地域保健・健康増進事業報告",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004027754"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "regional-health-promotion-report",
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
  "isActive": true,
};
