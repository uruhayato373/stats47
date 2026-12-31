import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shoppingCenterCinemaRate: MetricConfig = {
  "key": "shopping-center-cinema-rate",
  "title": "ショッピングセンターに入る映画館の割合",
  "description": "映画館の事業所のうち、ショッピングセンターを中心とする複合施設にあるものの割合。",
  "note": "対象は映画館を主な業務にしている事業所。映画館の数が少ない県は、1館の違いで割合が大きく変わる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003409800",
    "cdCat02": "00100",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "0021050",
        "0021080",
        "0021110",
        "0021140"
      ],
      "denominatorCodes": [
        "0021010"
      ]
    },
    "areaAxis": {
      "axis": "cat04",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003409800"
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
        "statsDataId": "0003132808",
        "cdCat02": "00100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021050",
            "0021080",
            "0021110",
            "0021140"
          ],
          "denominatorCodes": [
            "0021010"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003132808"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003327726",
        "cdCat02": "00100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021050",
            "0021080",
            "0021110",
            "0021140"
          ],
          "denominatorCodes": [
            "0021010"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003327726"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003184626",
        "cdCat02": "00100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021050",
            "0021080",
            "0021110",
            "0021140"
          ],
          "denominatorCodes": [
            "0021010"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003184626"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003114449",
        "cdCat02": "00100",
        "axisRatio": {
          "axis": "cat01",
          "numeratorCodes": [
            "0021050",
            "0021080",
            "0021110",
            "0021140"
          ],
          "denominatorCodes": [
            "0021010"
          ]
        },
        "areaAxis": {
          "axis": "cat04",
          "scheme": "name"
        },
        "displayName": "特定サービス産業実態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003114449"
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
