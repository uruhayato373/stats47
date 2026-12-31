import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const advanceAcquiredPublicLandHoldingArea: MetricConfig = {
  "key": "advance-acquired-public-land-holding-area",
  "title": "先行取得した公共用地の保有面積",
  "subtitle": "都道府県財政",
  "description": "事業に使う前に買って持っている公共用地の、年度末の面積。",
  "note": "都道府県の会計の決算で、市町村の会計は含まない。",
  "unit": "m²",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003173079",
    "cdTab": "203300",
    "cdCat03": "100",
    "displayName": "地方財政状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003173079"
  },
  "denominator": "none",
  "surveyId": "local-finance",
  "seriesEnd": {
    "lastYear": 2004,
    "reason": "e-Stat のデータベースの表は2004年度まで"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      1989,
      1990,
      1991,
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
      2004
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
