import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beverageTobaccoFeedManufacturingFixedAssets10plus: MetricConfig = {
  "key": "beverage-tobacco-feed-manufacturing-fixed-assets-10plus",
  "title": "飲料・たばこ・飼料製造業の有形固定資産額",
  "subtitle": "従業者10人以上の事業所",
  "description": "経済センサス‐活動調査で、産業中分類「飲料・たばこ・飼料製造業」の事業所が年末に持っていた土地・建物・機械などの有形固定資産の額。",
  "note": "従業者10人以上の事業所の値で、従業者30人以上の事業所を対象にした指標とは比べられない。2011年の値は2011年末、2016年の値は平成28年調査によるもので2015年末の額。市区町村の値は2016年だけ。値が伏せられた地域は順位に含まれない。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003389420",
    "cdCat01": "190",
    "cdCat02": "02040",
    "valueScale": 0.01,
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389420"
  },
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2011,
      2016
    ]
  },
  "yearFormat": "calendar",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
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
        "statsDataId": "0003389789",
        "cdCat01": "190",
        "cdCat02": "2400",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389789"
      },
      "reason": "2016年の表に無い2011年を、平成24年経済センサス‐活動調査の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389421",
        "cdCat01": "190",
        "cdCat02": "02040",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389421"
      },
      "reason": "政令指定都市以外の市区町村の値を市区町村の表から足す",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389420",
        "cdCat01": "190",
        "cdCat02": "02040",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389420"
      },
      "reason": "中分類の政令指定都市の値は市区町村の表に無いので、政令指定都市の表から足す",
      "entities": [
        "city"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003389421",
    "cdCat01": "190",
    "cdCat02": "02040",
    "valueScale": 0.01,
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003389421"
  },
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "isActive": true
};
