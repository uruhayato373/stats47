import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCattleHeadCountCensus: MetricConfig = {
  "key": "dairy-cattle-head-count-census",
  "title": "農業経営体が飼う乳牛の頭数",
  "description": "農業経営体が販売を目的に飼っている乳用牛の頭数。",
  "note": "2月1日現在の調査。5年ごとに行う。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002112579",
    "cdCat02": "1002",
    "areaTables": "agri-census-2020-type-livestock",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002112579"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063402",
    "cdCat02": "1002",
    "areaTables": "agri-census-2020-22",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063402"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055042",
        "cdCat01": "013",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055042"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055042",
        "cdCat01": "002",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055042"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003168825",
        "cdCat01": "002",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168825"
      },
      "reason": "主出典の表に無い年を、同じ項目を載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2005,
      2010,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
