import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const socialSportsFacilityCountByLocation: MetricConfig = {
  "key": "social-sports-facility-count-by-location",
  "title": "社会体育施設の数（所在地別）",
  "description": "地方公共団体が設置する体育施設（社会体育施設）を、施設がある場所で数えた数。",
  "note": "設置者の所在地で数える社会体育施設数（総数）とは一部の都道府県で値が違う。施設がある都道府県・市区町村で数える（施設を設置した自治体や法人の所在地ではない）。政令指定都市は区ごとの値だけで、市全体の値は載らない。市区町村の値は2011年度と2015年度。",
  "unit": "施設",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348924",
    "cdCat01": "120",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348924"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2008,
      2011,
      2015
    ]
  },
  "yearFormat": "fiscal",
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
        "unit": "施設/10万人",
        "decimalPlaces": 1
      },
      {
        "denominator": {
          "kind": "area",
          "per": 100
        },
        "unit": "施設/100km²",
        "decimalPlaces": 2
      }
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080111",
        "cdCat01": "120",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080111"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022667",
        "cdCat01": "120",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022667"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2008年度の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080078",
        "cdCat01": "250",
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080078"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "city"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003349095",
    "cdCat01": "250",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003349095"
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
