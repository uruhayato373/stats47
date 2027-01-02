import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalMerchandiseRetailAnnualSales: MetricConfig = {
  "key": "general-merchandise-retail-annual-sales",
  "title": "百貨店・総合スーパーなど総合小売店の年間販売額",
  "description": "商業統計調査の「各種商品小売業」の事業所の、年間商品販売額の合計。",
  "note": "調査の前の1年間の販売額。値が伏せられた県は順位に含まれない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149486",
    "cdCat01": "0134000",
    "cdCat02": "56",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149486"
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014349",
        "cdCat01": "020010000",
        "cdCat02": "030000000",
        "cdCat03": "55",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014349"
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
        "statsDataId": "0003014408",
        "cdCat01": "030000000",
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
        "cdCat01": "030000000",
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
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003149505",
        "cdCat01": "0031000",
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
        "cdCat01": "0031000",
        "cdCat02": "56",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003149506"
      },
      "entities": [
        "city"
      ],
      "reason": "市区町村の値は年ごとに別の表で公表される"
    }
  ],
  "denominator": "none",
  "surveyId": "commercial-statistics",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに、2014年より後の商業統計調査の県別の表が無い"
  },
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2014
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
  "isActive": true,
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003149505",
    "cdCat01": "0031000",
    "cdCat02": "56",
    "displayName": "商業統計調査"
  }
};
