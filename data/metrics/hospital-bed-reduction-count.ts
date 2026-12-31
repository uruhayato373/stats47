import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const hospitalBedReductionCount: MetricConfig = {
  "key": "hospital-bed-reduction-count",
  "title": "1年間に減った病院の病床数",
  "description": "医療施設調査の動態調査で、1年間に病院が許可の変更で減らした病床の数。",
  "note": "病院の開設や廃止による増減は含まない。年ごとの変動が大きい。県ごとの増減が無い年は順位に入らないことがある。",
  "unit": "床",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004012008",
    "cdTab": "49",
    "cdCat01": "2",
    "cdCat02": "1",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004012008"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "supplementalSources": [
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002013773",
        "cdTab": "49",
        "cdCat01": "2",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002013773"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003421841",
        "cdTab": "49",
        "cdCat01": "2",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003421841"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003296001",
        "cdTab": "48",
        "cdCat01": "2",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003296001"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003404697",
        "cdTab": "49",
        "cdCat01": "2",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003404697"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004048431",
        "cdTab": "49",
        "cdCat01": "2",
        "cdCat02": "1",
        "areaAxis": {
          "axis": "cat03",
          "scheme": "name"
        },
        "displayName": "医療施設調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004048431"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2019,
      2021,
      2022,
      2024
    ]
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
        "unit": "床/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
