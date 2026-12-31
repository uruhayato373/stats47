import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sawmillRoundwoodDemandVolume: MetricConfig = {
  "key": "sawmill-roundwood-demand-volume",
  "title": "製材工場に入る丸太の量",
  "description": "製材工場に1年間に入荷した素材（丸太）の量。",
  "note": "木材統計調査。県内の工場に入荷した素材（丸太）を数えた。",
  "unit": "千m³",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017599",
    "cdCat02": "1011",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017599"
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
        "statsDataId": "0001935372",
        "cdCat02": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935372"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415782",
        "cdTab": "170",
        "cdCat01": "100",
        "cdCat02": "110",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415782"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217414",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217414"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172408",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172408"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705248",
        "cdCat03": "001",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705248"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003121960",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003121960"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097570",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097570"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094134",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094134"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093714",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093714"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094328",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094328"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093690",
        "cdCat01": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093690"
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
      2013,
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
