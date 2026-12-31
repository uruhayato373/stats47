import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const largeBeefFarmCount: MetricConfig = {
  "key": "large-beef-farm-count",
  "title": "肉用牛を200頭以上飼う農家の数",
  "description": "肉用牛を200頭以上飼っている飼養者の数。",
  "note": "毎年2月1日現在の値。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001884088",
    "cdCat02": "022",
    "areaTables": "beef-farms-by-size",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001884088"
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
