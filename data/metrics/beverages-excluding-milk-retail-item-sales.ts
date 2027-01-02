import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const beveragesExcludingMilkRetailItemSales: MetricConfig = {
  "key": "beverages-excluding-milk-retail-item-sales",
  "title": "飲料（牛乳を除く）の小売販売額",
  "description": "経済センサス‐活動調査で、県内の小売事業所が販売した品目「飲料(牛乳を除く・茶類飲料を含む)」の年間販売額の合計。",
  "note": "その品目を扱うすべての業種の小売事業所の販売額を合計する。事業所のある県で数え、買った人の住む県とは一致しない。販売額は調査の前の年の1年間の額。2021年は経済センサス‐活動調査、2014年までは商業統計調査の値で、調査の方法が違うため前後をそのまま比べられない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004003266",
    "cdTab": "703-2021",
    "cdCat01": "58931",
    "displayName": "経済センサス-活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003266"
  },
  "supplementalSources": [
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "経済産業省「商業統計調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00550020"
      },
      "entities": [
        "prefecture"
      ],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149508",
        "cdCat02": "58931",
        "cdCat01": "0031000",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149508"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014455",
        "cdCat02": "57931",
        "cdCat01": "030000000",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014455"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014455",
        "cdCat01": "030000000",
        "cdCat02": "57931",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014455"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は同じ表の市区町村の行にある"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149508",
        "cdCat01": "0031000",
        "cdCat02": "58931",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149508"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は同じ表の市区町村の行にある"
    }
  ],
  "denominator": "none",
  "surveyId": "economic-census-activity",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2002,
      2007,
      2014,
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
