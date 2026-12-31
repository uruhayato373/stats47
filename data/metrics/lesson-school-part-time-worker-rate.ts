import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lessonSchoolPartTimeWorkerRate: MetricConfig = {
  "key": "lesson-school-part-time-worker-rate",
  "title": "習い事の教室で働く人のうちパート・アルバイトの割合",
  "description": "教養・技能教授業を主な業務とする事業所の従業者のうち、パート・アルバイトなど（常用）の割合。",
  "note": "対象は教養・技能教授業を主な業務にしている事業所。従業者には経営者や役員も含む。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409912",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0018140"
      ],
      "denominatorCodes": [
        "0018020"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409912"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "supplementalSources": [
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003132974",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0018140"
          ],
          "denominatorCodes": [
            "0018020"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132974"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003335190",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0018140"
          ],
          "denominatorCodes": [
            "0018020"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003335190"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003185803",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0018140"
          ],
          "denominatorCodes": [
            "0018020"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003185803"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003120658",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0018140"
          ],
          "denominatorCodes": [
            "0018020"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003120658"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003082375",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0018140"
          ],
          "denominatorCodes": [
            "0018020"
          ]
        },
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003082375"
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
      2010,
      2013,
      2014,
      2015,
      2017,
      2018
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
