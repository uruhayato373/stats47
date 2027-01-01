import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ministerLicensedConstructionContractorCount: MetricConfig = {
  "key": "minister-licensed-construction-contractor-count",
  "title": "国土交通大臣の許可を受けた建設業者の数",
  "description": "2つ以上の都道府県に営業所を置き、国土交通大臣の許可を受けている建設業者の数。",
  "note": "建設業の許可を受けた業者が対象で、工事の場所ではなく業者の所在地の都道府県で数える。2020年度以降は遡って集計し直した表の値で、2019年度以前とは水準が大きく違うため、年をまたいだ増減は比べられない。",
  "unit": "業者",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0004017120",
    "cdTab": "100",
    "cdCat03": "110",
    "displayName": "建設工事受注動態統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004017120"
  },
  "supplementalSources": [
    {
      "years": [
        2019
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2018
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2017
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2013
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2010
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2009
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2008
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003126340",
        "cdCat03": "110",
        "cdTab": "100",
        "displayName": "建設工事受注動態統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003126340"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "surveyId": "construction-orders-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2007,
    "to": 2024
  },
  "yearFormat": "fiscal",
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
        "unit": "業者/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
