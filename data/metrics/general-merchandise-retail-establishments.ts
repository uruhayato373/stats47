import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalMerchandiseRetailEstablishments: MetricConfig = {
  "key": "general-merchandise-retail-establishments",
  "title": "百貨店・総合スーパーなど総合小売店の数",
  "description": "商業統計調査と経済センサス‐活動調査の産業分類別の集計で、「各種商品小売業」に分類される事業所の数。",
  "note": "値が伏せられた地域は順位に含まれない。2007年と2014年は商業統計調査、ほかの年は経済センサス‐活動調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003257",
    "cdTab": "701-2021",
    "cdCat01": "56",
    "cdCat02": "0",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003257"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004003263",
    "cdTab": "701-2021",
    "cdCat01": "56",
    "displayName": "経済センサス‐活動調査"
  },
  "surveyId": "economic-census-activity",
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
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014349",
        "cdCat01": "010010000",
        "cdCat02": "010000000",
        "cdCat03": "55",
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
        "cdCat01": "010000000",
        "cdCat02": "55",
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
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014409",
        "cdCat01": "010000000",
        "cdCat02": "55",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014409"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389829",
        "cdCat01": "100",
        "cdCat02": "13930",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389829"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389836",
        "cdTab": "811",
        "cdCat01": "13930",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389836"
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
        "statsDataId": "0003149486",
        "cdCat01": "0131000",
        "cdCat02": "56",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149486"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149505",
        "cdCat01": "0010200",
        "cdCat02": "56",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149505"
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
        "statsDataId": "0003149506",
        "cdCat01": "0010200",
        "cdCat02": "56",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149506"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003403634",
        "cdCat01": "100",
        "cdCat02": "11980",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003403634"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389449",
        "cdTab": "811",
        "cdCat01": "11980",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389449"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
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
