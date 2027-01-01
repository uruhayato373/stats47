import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const livestockWorkContractorFarmEntityCount: MetricConfig = {
  "key": "livestock-work-contractor-farm-entity-count",
  "title": "畜産の作業を請け負う農業経営体の数",
  "description": "搾乳や飼料づくりなど、ほかの経営体の畜産の作業を請け負った農業経営体の数。",
  "note": "2月1日現在の調査。5年ごとに行う。",
  "unit": "経営体",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926054",
    "cdCat02": "012",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926054"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002063410",
    "cdCat02": "1012",
    "areaTables": "agri-census-2020-30",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002063410"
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
        "statsDataId": "0003278796",
        "cdTab": "0010",
        "cdCat01": "210",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003278796"
      },
      "areaRemap": "single-prefecture-region",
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
        "statsDataId": "0001926054",
        "cdCat02": "025",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name",
          "yearOffset": -5
        },
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001926054"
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
        "statsDataId": "0003168828",
        "cdCat01": "011",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003168828"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
