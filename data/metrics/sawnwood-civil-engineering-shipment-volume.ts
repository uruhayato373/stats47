import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawnwoodCivilEngineeringShipmentVolume: MetricConfig = {
  "key": "sawnwood-civil-engineering-shipment-volume",
  "title": "土木工事に使う製材品の出荷量",
  "description": "製材工場が土木建設用材として出荷した製材品の量。",
  "note": "製材工場が対象。",
  "unit": "千m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002066027",
    "cdCat02": "1012",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002066027"
  },
  "denominator": "none",
  "surveyId": "wood-supply-demand-report",
  "supplementalSources": [
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002017622",
        "cdCat02": "1012",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002017622"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001935392",
        "cdCat02": "012",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935392"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415791",
        "cdTab": "180",
        "cdCat01": "270",
        "cdCat02": "100",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415791"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217457",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217457"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218393",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218393"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003218369",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003218369"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003123547",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003123547"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094190",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094190"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093720",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093720"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094346",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094346"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093706",
        "cdCat01": "002",
        "cdCat02": "008",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093706"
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
      2013,
      2014,
      2015,
      2016,
      2018,
      2019,
      2020,
      2021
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
