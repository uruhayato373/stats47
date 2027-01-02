import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const footwearExceptShoeWholesaleGoodsSellerCount: MetricConfig = {
  "key": "footwear-except-shoe-wholesale-goods-seller-count",
  "title": "靴以外の履物を扱う卸売事業所の数",
  "subtitle": "ほかの品が本業の事業所も含む",
  "description": "商業統計調査の品目別の集計で、「靴以外の履物」を卸売で販売した事業所の数。業種を問わず数えている。",
  "note": "1つの事業所が扱う品目の分だけ、複数の品目で数えられる。2021年は経済センサス‐活動調査、2014年までは商業統計調査の値で、調査の方法が違うため前後をそのまま比べられない。2007年の値は、e-Stat の表に収録されている北海道・青森県・岩手県・宮城県・秋田県とその市区町村の分だけ。",
  "unit": "事業所",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149507",
    "cdCat01": "0010200",
    "cdCat02": "51322",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149507"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004003265",
    "cdCat01": "51322",
    "cdTab": "701-2021",
    "displayName": "経済センサス‐活動調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004003265"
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
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004003265",
        "cdCat01": "51322",
        "cdTab": "701-2021",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004003265"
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
        "statsDataId": "0003014454",
        "cdCat01": "010000000",
        "cdCat02": "50261",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014454"
      },
      "entities": [
        "prefecture",
        "city"
      ],
      "reason": "同じ品目の別の回の表の値を足す (商業統計調査の品目別の集計。値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149507",
        "cdCat01": "0010200",
        "cdCat02": "51322",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149507"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は同じ表の市区町村の行にある"
    }
  ],
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2021,
    "reason": "e-Stat のデータベースに、2021年より後の商業統計調査の県別の表が無い"
  },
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
        "unit": "事業所/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
