import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const waterSupplyEstablishmentCount: MetricConfig = {
  "key": "water-supply-establishment-count",
  "title": "民間が営む上水道業の事業所数",
  "description": "産業小分類が「上水道業」の民営事業所の数。",
  "note": "民営の事業所だけを数え、自治体の水道局や下水道の部署は含まない。2024年は雇用者のいない個人経営の事業所を含まず、2021年までは含むので、前後をそのまま比べられない。",
  "unit": "事業所",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040101",
    "cdCat01": "361",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040101"
  },
  "supplementalSources": [
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003353919",
        "cdTab": "003",
        "cdCat01": "284",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353919"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003090063",
        "cdTab": "004",
        "cdCat02": "11330",
        "cdCat01": "000",
        "cdCat03": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090063"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003353932",
        "cdTab": "003",
        "cdCat01": "2820",
        "cdCat02": "001",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353932"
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
        "statsDataId": "0003218645",
        "cdTab": "832",
        "cdCat03": "09620",
        "cdCat01": "000",
        "cdCat02": "000",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218645"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004005689",
        "cdTab": "102-2021",
        "cdCat01": "361",
        "cdCat02": "1",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004005689"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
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
        "statsDataId": "0003353932",
        "cdCat01": "2820",
        "cdCat02": "001",
        "cdTab": "003",
        "displayName": "経済センサス-基礎調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003353932"
      },
      "reason": "市区町村の値は年ごとに別の表で公表される",
      "entities": [
        "city"
      ]
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2009,
      2012,
      2014,
      2016,
      2021,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
