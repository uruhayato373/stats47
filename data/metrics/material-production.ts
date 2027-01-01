import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const materialProduction: MetricConfig = {
  "key": "material-production",
  "title": "素材生産量",
  "subtitle": "社会・人口統計体系の収録系列",
  "unit": "千ｍ3",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C3110",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1961
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1962
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1963
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1964
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1965
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1966
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1967
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1968
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1969
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1971
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1972
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1973
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1974
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003234708",
        "cdCat01": "100",
        "cdTab": "130",
        "displayName": "木材統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003234708"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1960,
    "to": 2013
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
    "isReversed": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "千ｍ3/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "千ｍ3/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
