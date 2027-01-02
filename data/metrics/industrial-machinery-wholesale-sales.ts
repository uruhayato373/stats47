import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industrialMachineryWholesaleSales: MetricConfig = {
  "key": "industrial-machinery-wholesale-sales",
  "title": "産業機械の卸売の年間販売額",
  "description": "経済センサス‐活動調査で、主な事業が「産業機械器具卸売業」の民営事業所の年間商品販売額の合計。",
  "note": "商品の販売額がある民営事業所が対象で、管理などの業務だけをする事業所は含まない。販売額は調査の前の年の1年間の額。2014年は商業統計調査、ほかの年は経済センサス‐活動調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003257",
    "cdTab": "703-2021",
    "cdCat01": "541",
    "cdCat02": "0",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003257"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004003263",
    "cdCat01": "541",
    "cdTab": "703-2021",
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
        "cdCat01": "330",
        "cdCat02": "11480",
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
        "cdCat01": "330",
        "cdCat02": "13370",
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
        "cdCat01": "0134000",
        "cdCat02": "541",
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
        "statsDataId": "0003389448",
        "cdCat01": "11480",
        "cdTab": "9820",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389448"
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
        "statsDataId": "0003389835",
        "cdCat01": "13370",
        "cdTab": "9820",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389835"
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
        "cdCat02": "030000000",
        "cdCat03": "531",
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
        "cdCat01": "030000000",
        "cdCat02": "531",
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
        "cdCat01": "0031000",
        "cdCat02": "541",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
