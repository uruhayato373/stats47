import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const privateEstablishmentChangeCount3years: MetricConfig = {
  "key": "private-establishment-change-count-3years",
  "title": "民営の事業所の数の増減",
  "description": "3年前の調査から民営事業所が増えた数。減った場合はマイナスになる。",
  "unit": "事業所",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000041658",
    "cdCat01": "003",
    "displayName": "事業所・企業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000041658"
  },
  "surveyId": "establishment-enterprise-census-survey",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      1994,
      1999,
      2004
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "subtitle": "3年間",
  "note": "民営の事業所が対象。3年前の前回の調査と比べた値。調査の方法が違う2009年以降の経済センサスの値とは、そのまま比べられない。市区町村は調査時点の区域で数えた値で、その後に合併した市区町村は合併前の区域。",
  "supplementalSources": [
    {
      "years": [
        1994
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000040855",
        "cdCat01": "001",
        "cdCat02": "003",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000040855"
      },
      "reason": "年ごとに別の表で公表される"
    },
    {
      "years": [
        1999
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0000041273",
        "cdCat01": "003",
        "displayName": "事業所・企業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0000041273"
      },
      "reason": "年ごとに別の表で公表される"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
