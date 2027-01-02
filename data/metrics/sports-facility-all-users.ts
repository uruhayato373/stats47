import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sportsFacilityAllUsers: MetricConfig = {
  "key": "sports-facility-all-users",
  "title": "社会体育施設と民間体育施設の利用者数",
  "description": "社会体育施設と民間体育施設を1年間に利用した延べ人数。",
  "note": "2010年度以前は千人単位の公表値。利用者数は延べ人数。調査の前年度1年間の実績。市区町村の値は政令指定都市だけ。仙台市は原表の地域コードがほかの表と違うため載らない。市区町村の値は2014年度だけ。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003366271",
    "cdCat01": "232",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366271"
  },
  "surveyId": "social-education-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2010,
      2014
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      },
      {
        "type": "series",
        "metric": "social-sports-facility-users",
        "label": "社会体育施設"
      },
      {
        "type": "series",
        "metric": "private-sports-facility-users",
        "label": "民間体育施設"
      }
    ]
  },
  "supplementalSources": [
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003080112",
        "cdCat01": "232",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name"
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003080112"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2011年度の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "valueScale": 1000
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003022671",
        "cdCat01": "100",
        "areaAxis": {
          "axis": "cat02",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "社会教育調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003022671"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた2008年度の回の表から補う",
      "entities": [
        "prefecture"
      ],
      "valueScale": 1000
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003366271",
    "cdCat01": "232",
    "displayName": "社会教育調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003366271"
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
