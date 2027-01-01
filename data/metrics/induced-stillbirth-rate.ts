import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const inducedStillbirthRate: MetricConfig = {
  "key": "induced-stillbirth-rate",
  "title": "人工死産率",
  "subtitle": "出産数千当たり",
  "unit": "出産千対",
  "category": "socialsecurity",
  "description": "出産 (出生と妊娠満12週以後の死産の合計) 1,000に対する人工死産の数。人工死産は、胎児の母体内生存が確実なときに人工的な処置を加えて死産になったもので、母体保護法による妊娠満12週以後の人工妊娠中絶を含む。",
  "note": "件数の少ない県は年ごとの変動が大きい。妊娠満12週未満を含む人工妊娠中絶の件数は、衛生行政報告例が別の定義で集計している。率の高さは、医療や支援の良し悪しを単独では表さない。",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411801",
    "cdTab": "10230",
    "cdCat01": "00120",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411801",
  },
  "supplementalSources": [
    {
      "years": [
        1996
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1997
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1998
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2001
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2002
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2003
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411563",
        "cdCat01": "320",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411563"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1955
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411801",
        "cdTab": "10230",
        "cdCat01": "00120",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411801"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1950,
        1960
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411801",
        "cdTab": "10230",
        "cdCat01": "00120",
        "displayName": "人口動態統計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411801"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {"years": [1950, 1955, 1960, 1965, 1970, 1975, 1980, 1985, 1990, 1995, 1996, 1997, 1998, 1999, 2000, 2001, 2002, 2003, 2005, 2010, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]},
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
