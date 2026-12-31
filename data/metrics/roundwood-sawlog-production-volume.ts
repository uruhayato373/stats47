import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const roundwoodSawlogProductionVolume: MetricConfig = {
  "key": "roundwood-sawlog-production-volume",
  "title": "製材用の丸太の生産量",
  "description": "製材用に生産された素材（丸太）の量。",
  "note": "木材統計調査。素材（丸太）の生産量。",
  "unit": "千m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017608",
    "cdCat02": "1010",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017608"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935381",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415785",
        "cdTab": "130",
        "cdCat01": "100",
        "cdCat02": "110",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415785"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217423",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217423"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172430",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172430"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705257",
        "cdCat03": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705257"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097537",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097537"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094167",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094167"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093764",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093764"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003070045",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003070045"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093679",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093679"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2008,
      2009,
      2010,
      2011,
      2012,
      2015,
      2016,
      2017,
      2018,
      2019,
      2020
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
