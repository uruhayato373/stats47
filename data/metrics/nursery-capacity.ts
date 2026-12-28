import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nurseryCapacity: MetricConfig = {
  "isActive": true,
  "key": "nursery-capacity",
  "title": "保育所等の定員数",
  "subtitle": "幼保連携型認定こども園を除く",
  "description": "保育所と保育所型認定こども園が認可などを受けた定員の合計。",
  "note": "社会福祉施設等調査の10月1日時点の数。標本調査の推計値。2023年から幼保連携型認定こども園が集計から外れたため、2022年以前の値とは比べられない。認定こども園への移行が進んだ県ほど小さく出る。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010110",
    "cdCat01": "J2505",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearExclusions": [
    {
      "years": [
        1975,
        1976,
        1977,
        1978,
        1979,
        1980,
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
        2022
      ],
      "kind": "series-break",
      "reason": "2023年から幼保連携型認定こども園が集計から外れ、それより前の値と同じ系列として比べられないため、2023年以降だけを掲載する (note のとおり)"
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "public-nursery-capacity",
        "label": "公営"
      }
    ]
  }
};
