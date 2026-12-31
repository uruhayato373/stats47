import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialMachineryLeasingIndustryPartTimeWorkerRate: MetricConfig = {
  "key": "industrial-machinery-leasing-industry-part-time-worker-rate",
  "title": "産業用機械のリース・レンタル業で働く人のうちパート・アルバイトの割合",
  "description": "産業用機械器具賃貸業を主な業務とする事業所の従業者のうち、パート・アルバイトなど（常用）の割合。",
  "note": "対象は産業用機械器具賃貸業を主な業務にしている事業所。従業者には経営者や役員も含む。",
  "unit": "％",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409433",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0025130"
      ],
      "denominatorCodes": [
        "0025010"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409433"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "supplementalSources": [
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003273232",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0025130"
          ],
          "denominatorCodes": [
            "0025010"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003273232"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003179180",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0025130"
          ],
          "denominatorCodes": [
            "0025010"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003179180"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "特定サービス産業実態調査は2018年調査で終わり、経済構造実態調査に引き継がれた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2017,
      2018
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
