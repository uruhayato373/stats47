import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const givenNameChangeNotificationCount: MetricConfig = {
  "key": "given-name-change-notification-count",
  "title": "下の名前を変える届出の件数",
  "description": "家庭裁判所の許可を受けて名を変更する届出の件数。",
  "note": "2025年度の振り仮名に関する届出は含まない。市区町村の窓口で受け付けた届出の件数で、他の市区町村から送られた分は含まない。法務局・地方法務局の管轄ごとの件数で、北海道は4つの管区の合計。",
  "unit": "件",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003324928",
    "cdCat01": "100",
    "cdCat02": "110",
    "axisSum": {
      "axis": "cat03",
      "codes": [
        "422",
        "424"
      ]
    },
    "areaAxis": {
      "axis": "area",
      "scheme": "bureau"
    },
    "displayName": "戸籍統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003324928"
  },
  "denominator": "none",
  "surveyId": "family-register-statistics",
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
        "statsDataId": "0003324928",
        "cdCat01": "100",
        "cdCat02": "110",
        "cdCat03": "420",
        "areaAxis": {
          "axis": "area",
          "scheme": "bureau"
        },
        "displayName": "戸籍統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003324928"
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
  "yearFormat": "fiscal",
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
