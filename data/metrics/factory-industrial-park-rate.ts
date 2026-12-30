import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const factoryIndustrialParkRate: MetricConfig = {
  "key": "factory-industrial-park-rate",
  "title": "工業団地内立地率（都道府県別）",
  "note": "2020年に値があるのは38都道府県。青森・東京・福井・島根・徳島・長崎・大分・宮崎・沖縄は、出典の表に行が無い。",
  "unit": "%",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411445",
    "displayName": "工業団地内立地率（都道府県別）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411445",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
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
      2020,
    ],
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "isActive": true,
};
