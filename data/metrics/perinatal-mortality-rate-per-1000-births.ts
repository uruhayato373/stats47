import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const perinatalMortalityRatePer1000Births: MetricConfig = {
  "key": "perinatal-mortality-rate-per-1000-births",
  "title": "周産期死亡率",
  "subtitle": "出生数＋死産数（妊娠満22週以後）千当たり",
  "denominator": { "kind": "other", "per": 1000, "scope": "出生数＋死産数（妊娠満22週以後）" },
  "unit": "出産千対",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010209",
    "cdCat01": "#I07106",
    "displayName": "人口動態統計",
    "url": "https://www.mhlw.go.jp/toukei/list/81-1.html",
  },
  "supplementalSources": [
    {
      "years": [
        1980
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411827",
        "cdCat01": "00130",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1985
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411827",
        "cdCat01": "00130",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1990
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411827",
        "cdCat01": "00130",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411827"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "330",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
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
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
