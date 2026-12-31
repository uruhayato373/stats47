import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const discriminationHumanRightsConsultationCount: MetricConfig = {
  "key": "discrimination-human-rights-consultation-count",
  "title": "差別に関する人権相談件数",
  "description": "女性、高齢者、障害者、外国人などへの差別待遇に関する人権相談の件数。",
  "note": "2025年に相談の種類の区分が組み替えられた。法務局と人権擁護委員が受けた相談の件数。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003286662",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "1180",
        "1190",
        "1200",
        "1210",
        "1220",
        "1230",
        "1240",
        "1250",
        "1260",
        "1270",
        "1280",
        "1290",
        "1300",
        "1310",
        "1320"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "人権侵犯事件統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003286662"
  },
  "denominator": "none",
  "surveyId": "human-rights-violation-statistics",
  "supplementalSources": [
    {
      "years": [
        2006,
        2007,
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015,
        2016,
        2017,
        2018,
        2019,
        2020,
        2021,
        2022,
        2023,
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003286662",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "280",
            "290",
            "300",
            "310",
            "320",
            "330",
            "340",
            "380",
            "390",
            "400",
            "410",
            "420"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "bureau"
        },
        "displayName": "人権侵犯事件統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003286662"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2006,
    "to": 2025
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "件/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
