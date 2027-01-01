import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationGrowthRate: MetricConfig = {
  "key": "population-growth-rate",
  "title": "人口増減率",
  "unit": "‰",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A192003",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "supplementalSources": [
    {
      "years": [1991, 1992, 1993, 1994, 1995],
      "source": {
        "kind": "estat",
        "statsDataId": "0004057064",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004057064"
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
        "statsDataId": "0004029965",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004029965"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [2002, 2003, 2004, 2005, 2006],
      "source": {
        "kind": "estat",
        "statsDataId": "0004010046",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004010046"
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
        "statsDataId": "0004008046",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004008046"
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
        "statsDataId": "0003459024",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003459024"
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
        "statsDataId": "0004021104",
        "displayName": "人口推計",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004021104"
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
    "isReversed": false,
    "isSymmetrized": false,
    "divergingMidpoint": "zero",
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
