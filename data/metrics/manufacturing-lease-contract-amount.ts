import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const manufacturingLeaseContractAmount: MetricConfig = {
  "key": "manufacturing-lease-contract-amount",
  "title": "製造業のリース契約額",
  "description": "製造業の事業所が1年間に新しく結んだリース契約の金額。",
  "note": "工業統計調査で、従業者30人以上の事業所が対象。",
  "unit": "百万円",
  "category": "miningindustry",
  "source": {
    "kind": "estat",
    "statsDataId": "0003144094",
    "cdCat01": "12010000",
    "cdCat02": "00",
    "displayName": "工業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003144094"
  },
  "denominator": "none",
  "surveyId": "industrial-statistics",
  "supplementalSources": [
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003127835",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003127835"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097845",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097845"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094712",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094712"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003085432",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003085432"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003090092",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003090092"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003092849",
        "cdCat01": "12010000",
        "cdCat02": "00",
        "displayName": "工業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003092849"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [2011],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389796",
        "cdCat01": "230",
        "cdCat02": "000",
        "cdCat03": "1750",
        "areaAxis": {
          "axis": "area",
          "scheme": "name",
          "yearOffset": -1
        },
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389796"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [2016],
      "source": {
        "kind": "estat",
        "statsDataId": "0003389395",
        "cdCat01": "350",
        "cdCat02": "01490",
        "displayName": "経済センサス‐活動調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003389395"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat のデータベースに、2016年より後のこの項目の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {"years": [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2016]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
