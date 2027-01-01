import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employedPersons: MetricConfig = {
  "key": "employed-persons",
  "title": "就業者数",
  "subtitle": "総数",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F1102",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [
        1950
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1955
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1965
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    },
    {
      "years": [
        1970
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003412176",
        "cdCat01": "120",
        "cdCat02": "100",
        "cdTab": "320",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003412176"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)",
      "entities": [
        "prefecture"
      ]
    }
  ],
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020206",
    "cdCat01": "F1102",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1950,
      1955,
      1960,
      1965,
      1970,
      1975,
      1980,
      1981,
      1982,
      1983,
      1984,
      1985,
      1986,
      1987,
      1988,
      1989,
      1990,
      1991,
      1992,
      1993,
      1994,
      1995,
      1996,
      1997,
      1998,
      1999,
      2000,
      2001,
      2002,
      2003,
      2004,
      2005,
      2006,
      2007,
      2008,
      2009,
      2010,
      2011,
      2012,
      2013,
      2014,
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
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "employed-persons-age-15-19",
        "label": "15〜19歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-20-24",
        "label": "20〜24歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-25-29",
        "label": "25〜29歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-30-34",
        "label": "30〜34歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-35-39",
        "label": "35〜39歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-40-44",
        "label": "40〜44歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-45-49",
        "label": "45〜49歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-50-54",
        "label": "50〜54歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-55-59",
        "label": "55〜59歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-60-64",
        "label": "60〜64歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-65-69",
        "label": "65〜69歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-70-74",
        "label": "70〜74歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-75-79",
        "label": "75〜79歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-80-84",
        "label": "80〜84歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-age-85plus",
        "label": "85歳以上",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-15-19",
        "label": "男性・15〜19歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-20-24",
        "label": "男性・20〜24歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-25-29",
        "label": "男性・25〜29歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-30-34",
        "label": "男性・30〜34歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-35-39",
        "label": "男性・35〜39歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-40-44",
        "label": "男性・40〜44歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-45-49",
        "label": "男性・45〜49歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-50-54",
        "label": "男性・50〜54歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-55-59",
        "label": "男性・55〜59歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-60-64",
        "label": "男性・60〜64歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-65-69",
        "label": "男性・65〜69歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-65plus",
        "label": "男性・65歳以上",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-70-74",
        "label": "男性・70〜74歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-75-79",
        "label": "男性・75〜79歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-80-84",
        "label": "男性・80〜84歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-male-age-85plus",
        "label": "男性・85歳以上",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-15-19",
        "label": "女性・15〜19歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-20-24",
        "label": "女性・20〜24歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-25-29",
        "label": "女性・25〜29歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-30-34",
        "label": "女性・30〜34歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-35-39",
        "label": "女性・35〜39歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-40-44",
        "label": "女性・40〜44歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-45-49",
        "label": "女性・45〜49歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-50-54",
        "label": "女性・50〜54歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-55-59",
        "label": "女性・55〜59歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-60-64",
        "label": "女性・60〜64歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-65-69",
        "label": "女性・65〜69歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-65plus",
        "label": "女性・65歳以上",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-70-74",
        "label": "女性・70〜74歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-75-79",
        "label": "女性・75〜79歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-80-84",
        "label": "女性・80〜84歳",
      },
      {
        "type": "series",
        "metric": "employed-persons-female-age-85plus",
        "label": "女性・85歳以上",
      },
    ],
  },
  "isActive": true,
};
