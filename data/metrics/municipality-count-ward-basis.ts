import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const municipalityCountWardBasis: MetricConfig = {
  "key": "municipality-count-ward-basis",
  "title": "市区町村の数（指定都市は区ごと）",
  "subtitle": "総数",
  "description": "農林業センサスの農山村地域調査で数えた市区町村の数。政令指定都市は区を1つずつ数える。",
  "note": "政令指定都市は区ごとに1つと数えるため、通常の市区町村数より多い。市町村合併で市区町村の総数が減っているため、年をまたいで増減を読むときは注意する。",
  "unit": "市区町村",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003196900",
    "cdCat01": "100",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003196900"
  },
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2005,
      2015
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
        "statsDataId": "0003279486",
        "cdCat01": "100",
        "displayName": "農林業センサス",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003279486"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う",
      "areaRemap": "single-prefecture-region"
    }
  ],
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "urban-agricultural-area-municipality-count",
        "label": "都市的地域"
      },
      {
        "type": "series",
        "metric": "flat-agricultural-area-municipality-count",
        "label": "平地農業地域"
      },
      {
        "type": "series",
        "metric": "hilly-agricultural-area-municipality-count",
        "label": "中間農業地域"
      },
      {
        "type": "series",
        "metric": "mountain-agricultural-area-municipality-count",
        "label": "山間農業地域"
      }
    ]
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
