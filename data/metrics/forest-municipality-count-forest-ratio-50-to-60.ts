import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestMunicipalityCountForestRatio50To60: MetricConfig = {
  "key": "forest-municipality-count-forest-ratio-50-to-60",
  "title": "林野がある市区町村の数",
  "subtitle": "林野率50〜60%未満",
  "description": "農林業センサスの農山村地域調査で、総土地面積に占める林野面積の割合 (林野率) が50〜60%未満の市区町村の数。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。該当する市区町村の無い県は順位に出ない。市町村合併で市区町村の総数が減っているため、年をまたいで増減を読むときは注意する。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931570",
    "cdCat02": "009",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931570"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2015,
      2020
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003279492",
        "cdCat01": "180",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279492"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う",
      "areaRemap": "single-prefecture-region"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003196882",
        "cdCat01": "180",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196882"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    }
  ],
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "denominator": "none",
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
