import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const slaughterhouseCount: MetricConfig = {
  "key": "slaughterhouse-count",
  "title": "と畜場の数",
  "description": "豚や牛、馬を食肉に処理すると畜場の数。",
  "note": "2024年は福井に該当がなく、順位に含まない。",
  "unit": "か所",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004037197",
    "cdCat02": "1022",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "畜産物流通調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004037197"
  },
  "supplementalSources": [
    {
      "years": [
        2023
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002111088",
        "cdCat02": "1022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002111088"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2022
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0002066123",
        "cdCat02": "1022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002066123"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001995481",
        "cdCat02": "1022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001995481"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001899313",
        "cdCat02": "022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001899313"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001875397",
        "cdCat02": "022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001875397"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0001874750",
        "cdCat02": "022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0001874750"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003275292",
        "cdCat02": "022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003275292"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003215900",
        "cdCat02": "022",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003215900"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2006
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2005
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2004
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003368795",
        "cdCat01": "310",
        "displayName": "畜産物流通調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003368795"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "livestock-distribution-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1999,
    "to": 2024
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
  "isActive": true,
};
