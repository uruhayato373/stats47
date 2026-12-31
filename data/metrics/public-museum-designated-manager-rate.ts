import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicMuseumDesignatedManagerRate: MetricConfig = {
  "key": "public-museum-designated-manager-rate",
  "title": "指定管理者が運営する公立博物館の割合",
  "description": "公立の博物館のうち、指定管理者に運営を任せている館の割合。",
  "note": "館の数が少ない県は1館で割合が大きく変わる。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348767",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "020",
        "022",
        "034",
        "040",
        "050",
        "060"
      ],
      "denominatorCodes": [
        "092",
        "152",
        "212",
        "272",
        "332"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348767"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079837",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "020",
            "032",
            "040",
            "050",
            "060"
          ],
          "denominatorCodes": [
            "092",
            "152",
            "212",
            "272",
            "332"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079837"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat のデータベースに2015年度の調査より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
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
