import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mountainAgriculturalAreaMunicipalityCount: MetricConfig = {
  "key": "mountain-agricultural-area-municipality-count",
  "title": "市区町村の数（指定都市は区ごと）",
  "subtitle": "山間農業地域",
  "description": "農林業センサスの農山村地域調査で、農業地域類型が山間農業地域に分類された市区町村の数。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。農業地域類型は土地の使い方や地形などで市区町村を4つに分けた区分。該当する市区町村の無い県は順位に出ない。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003279486",
    "cdCat01": "140",
    "displayName": "農林業センサス",
    "areaRemap": "single-prefecture-region",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003279486"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
