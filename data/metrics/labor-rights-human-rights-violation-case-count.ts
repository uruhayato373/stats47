import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const laborRightsHumanRightsViolationCaseCount: MetricConfig = {
  "key": "labor-rights-human-rights-violation-case-count",
  "title": "働く場の人権侵犯事件の件数",
  "description": "労働に関する権利の人権侵犯事件の件数。",
  "note": "2025年に区分が組み替えられた。法務局が人権侵犯の疑いがある事件として扱った件数。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003286661",
    "axisSum": {
      "axis": "cat01",
      "codes": [
        "1730",
        "1740",
        "1750",
        "1760",
        "1770"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "人権侵犯事件統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003286661"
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
        "statsDataId": "0003286661",
        "axisSum": {
          "axis": "cat01",
          "codes": [
            "730",
            "740",
            "750"
          ]
        },
        "areaAxis": {
          "axis": "area",
          "scheme": "bureau"
        },
        "displayName": "人権侵犯事件統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003286661"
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
    "colorScheme": "interpolateReds",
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
