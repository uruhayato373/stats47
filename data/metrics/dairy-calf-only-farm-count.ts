import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCalfOnlyFarmCount: MetricConfig = {
  "key": "dairy-calf-only-farm-count",
  "title": "育成中の乳牛だけを飼う農家の数",
  "description": "2歳以上の乳用牛を飼わず、2歳未満の牛だけを育てている飼養者の数。",
  "note": "毎年2月1日現在の値。値が無い県は、該当が無いか公表されていない。",
  "unit": "戸",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001883982",
    "cdCat02": "002",
    "areaTables": "dairy-farms-by-size",
    "displayName": "畜産統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001883982"
  },
  "denominator": "none",
  "surveyId": "livestock-statistics",
  "seriesEnd": {
    "lastYear": 2015,
    "reason": "e-Stat の県ごとの累年の表に、2015年より後の比べられる値が無い"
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
      1975,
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
      2004,
      2005,
      2006,
      2007,
      2009,
      2015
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
