import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicHallWeekendClassRate: MetricConfig = {
  "key": "public-hall-weekend-class-rate",
  "title": "公民館の学級・講座の土日実施割合",
  "description": "公民館の学級・講座のうち、土曜日か日曜日に実施したものの割合。",
  "note": "公民館（公民館類似施設は含まない）が対象。調査の前年度1年間の実績。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003228560",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "040"
      ],
      "denominatorCodes": [
        "010"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003228560"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003021580",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "040"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003021580"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003079758",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "040"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003079758"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003103051",
        "axisRatio": {
          "axis": "cat02",
          "numeratorCodes": [
            "030"
          ],
          "denominatorCodes": [
            "010"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003103051"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2008,
      2010,
      2014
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
