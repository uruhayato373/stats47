import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const peninsulaDevelopmentAreaMunicipalityCount: MetricConfig = {
  "key": "peninsula-development-area-municipality-count",
  "title": "半島振興対策実施地域に指定された市区町村の数",
  "description": "農林業センサスの農山村地域調査で、半島振興法にもとづく半島振興対策実施地域の指定に該当する市区町村の数。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。該当する市区町村の無い県は順位に出ない。市町村合併で市区町村の総数が減っているため、年をまたいで増減を読むときは注意する。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001931571",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001931571"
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
        "statsDataId": "0003279487",
        "cdCat01": "230",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279487"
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
        "statsDataId": "0003196920",
        "cdCat01": "230",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003196920"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
