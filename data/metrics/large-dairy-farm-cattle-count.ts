import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeDairyFarmCattleCount: MetricConfig = {
  "key": "large-dairy-farm-cattle-count",
  "title": "乳牛を100頭以上飼う酪農家の乳牛の頭数",
  "description": "2歳以上の乳用牛を100頭以上飼っている酪農家が飼う、2歳以上の乳用牛の頭数。",
  "note": "毎年2月1日現在の値。値が無い県は、該当が無いか公表されていない。",
  "unit": "頭",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001884032",
    "cdCat02": "019",
    "areaTables": "dairy-cattle-by-size",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001884032"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat の県ごとの累年の表に、2019年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1991,
      1992,
      1993,
      1994,
      1996,
      1997,
      1998,
      1999,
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
      2019
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
