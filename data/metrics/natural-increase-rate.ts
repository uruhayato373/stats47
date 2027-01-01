import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const naturalIncreaseRate: MetricConfig = {
  "key": "natural-increase-rate",
  "title": "自然増減率",
  "description": "人口推計における1年間の自然増減数（出生児数から死亡者数を引いた数）を期首人口で割り、人口1,000人当たりで表した率。",
  "note": "転入・転出や出入国による社会増減は含まない。負の値は、期間中の死亡者数が出生児数を上回った自然減少を示す。",
  "unit": "‰",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A4401",
    "displayName": "人口推計",
    "url": "https://www.stat.go.jp/data/jinsui/index.html",
  },
  "supplementalSources": [
    {
      "years": [1991, 1992, 1993, 1994, 1995],
      "source": {
        "kind": "estat",
        "statsDataId": "0004057065",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004057065"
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
        "statsDataId": "0004029966",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029966"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2002, 2003, 2004, 2005, 2006],
      "source": {
        "kind": "estat",
        "statsDataId": "0004010047",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004010047"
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
        "statsDataId": "0004008047",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004008047"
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
        "statsDataId": "0003459025",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459025"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2016,
        2017,
        2018,
        2019,
        2020
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004021105",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004021105"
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
