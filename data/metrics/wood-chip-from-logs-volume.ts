import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const woodChipFromLogsVolume: MetricConfig = {
  "key": "wood-chip-from-logs-volume",
  "title": "丸太からつくる木材チップの量",
  "description": "素材（原木）を原料にして生産した木材チップの量。",
  "note": "木材チップ工場（製材工場などとの兼営を含む）が対象。",
  "unit": "千t",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0002017634",
    "cdCat02": "1002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "木材統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002017634"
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
        "statsDataId": "0001935410",
        "cdCat02": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001935410"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003217501",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003217501"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003415804",
        "cdCat01": "110",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003415804"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003172509",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003172509"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001705301",
        "cdCat03": "002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001705301"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003122041",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003122041"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003097636",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003097636"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094246",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094246"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003093821",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003093821"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003094381",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003094381"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003055430",
        "cdCat02": "001",
        "cdCat01": "002",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003055430"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003159349",
        "cdCat01": "002",
        "cdCat02": "001",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003159349"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002119508",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002119508"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004042025",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004042025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234674",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234674"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234674",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234674"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234673",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234673"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234673",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234673"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234673",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234673"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234673",
        "cdCat01": "110",
        "cdCat02": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234673"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066039",
        "cdCat02": "1002",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066039"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2002,
    "to": 2023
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
