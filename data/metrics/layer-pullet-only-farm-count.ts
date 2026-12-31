import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const layerPulletOnlyFarmCount: MetricConfig = {
  "key": "layer-pullet-only-farm-count",
  "title": "採卵用のひなだけを育てる農家の数",
  "description": "卵を産む成鶏を飼わず、採卵用のひなだけを育てている経営の数。",
  "note": "毎年2月1日現在の値。値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001884488",
    "cdCat02": "028",
    "areaTables": "layer-farms-by-size",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001884488"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "seriesEnd": {
    "lastYear": 2016,
    "reason": "e-Stat の県ごとの累年の表に、2016年より後の比べられる値が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1963,
      1964,
      1965,
      1966,
      1967,
      1968,
      1969,
      1970,
      1971,
      1972,
      1973,
      1974,
      1976,
      1977,
      1978,
      1979,
      1981,
      1982,
      1983,
      1984,
      1986,
      1987,
      1988,
      1989,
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
      2004,
      2006,
      2007,
      2008,
      2009,
      2012,
      2014,
      2016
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
