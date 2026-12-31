import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const layerTotalHenAndPulletCount: MetricConfig = {
  "key": "layer-total-hen-and-pullet-count",
  "title": "採卵鶏の飼養羽数(ひなを含む)",
  "description": "卵をとるために飼っている鶏の羽数。卵を産む成鶏のめすと、育成中のひなを合わせた数。",
  "note": "毎年2月1日現在の値。種をとるための鶏は含まない。",
  "unit": "千羽",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001884438",
    "cdCat02": "005",
    "areaTables": "layers",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001884438"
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
      1960,
      1962,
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
      1975,
      1976,
      1977,
      1978,
      1979,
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
      2006,
      2007,
      2008,
      2009,
      2011,
      2012,
      2013,
      2014,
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
