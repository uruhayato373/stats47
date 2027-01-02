import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const applianceMachineryStoreFloorArea: MetricConfig = {
  "key": "appliance-machinery-store-floor-area",
  "title": "電器店などの機械器具の店の売場面積",
  "description": "経済センサス‐活動調査で、主な事業が「機械器具小売業(自動車,自転車を除く)」の小売事業所の売場面積の合計。",
  "note": "商品の販売額がある民営事業所が対象で、管理などの業務だけをする事業所は含まない。売場面積を調べない業態は含まない。2014年は商業統計調査、ほかの年は経済センサス‐活動調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "m²",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003257",
    "cdTab": "704-2021",
    "cdCat01": "593",
    "cdCat02": "0",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003257"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004003263",
    "cdCat01": "593",
    "cdTab": "704-2021",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003263"
  },
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "supplementalSources": [
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003403634",
        "cdCat01": "350",
        "cdCat02": "12740",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003403634"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389829",
        "cdCat01": "350",
        "cdCat02": "14800",
        "displayName": "経済センサス-活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389829"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149486",
        "cdCat01": "0138000",
        "cdCat02": "593",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149486"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003389449",
        "cdCat01": "12740",
        "cdTab": "10080",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389449"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389836",
        "cdCat01": "14800",
        "cdTab": "10080",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389836"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014349",
        "cdCat01": "020010000",
        "cdCat02": "060000000",
        "cdCat03": "592",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014408",
        "cdCat01": "060000000",
        "cdCat02": "592",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014408"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149505",
        "cdCat01": "0061000",
        "cdCat02": "593",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149505"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    }
  ],
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2012,
      2014,
      2016,
      2021
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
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
        "unit": "m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
