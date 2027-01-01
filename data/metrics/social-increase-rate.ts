import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const socialIncreaseRate: MetricConfig = {
  "key": "social-increase-rate",
  "title": "社会増減率",
  "note": "前年10月から当年9月までの1年間の値です。",
  "description": "転入などによる人口の増加と、転出などによる人口の減少の差を人口1,000人当たりで表した値です。正の値は社会増、負の値は社会減を示します。",
  "unit": "‰",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A5301",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [1991, 1992, 1993, 1994, 1995],
      "source": {
        "kind": "estat",
        "statsDataId": "0004057066",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004057066"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        1996,
        1997,
        1998,
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004029967",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029967"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2002, 2003, 2004, 2005, 2006],
      "source": {
        "kind": "estat",
        "statsDataId": "0004010048",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004010048"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2007,
        2008,
        2009,
        2010,
        2011
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004008048",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004008048"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003459026",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459026"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016,
        2017,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004021106",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004021106"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2021,
        2022,
        2023,
        2024
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003448236",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003448236"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture",
  ],
  "years": {"years": [1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999, 2002, 2003, 2004, 2005, 2006, 2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024]},
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
    "isReversed": false,
    "isSymmetrized": false,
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
