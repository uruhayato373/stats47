import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const lifelongLearningCenterUsers: MetricConfig = {
  "key": "lifelong-learning-center-users",
  "title": "生涯学習センターの利用者数",
  "description": "生涯学習センターを利用した人の延べ人数。団体利用と個人利用の合計。",
  "note": "生涯学習センターが対象。調査の前年度1年間の実績。市区町村の値は政令指定都市だけ（仙台市を除く）。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003349090",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "227",
        "202"
      ]
    },
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003349090"
  },
  "denominator": "none",
  "surveyId": "social-education-survey",
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080126",
        "axisSum": {
          "axis": "cat02",
          "codes": [
            "023",
            "202"
          ]
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080126"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022671",
        "cdCat01": "130",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022671"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2008年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年より後の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2014
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003366271",
    "cdCat01": "290",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366271"
  }
};
