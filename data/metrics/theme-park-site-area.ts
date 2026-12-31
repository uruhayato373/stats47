import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const themeParkSiteArea: MetricConfig = {
  "key": "theme-park-site-area",
  "title": "遊園地・テーマパーク・公園の敷地面積",
  "description": "公園、遊園地・テーマパークの事業所の総敷地面積。",
  "note": "公園、遊園地・テーマパークを主な業務にしている事業所の分。公の公園すべてではない。",
  "unit": "m²",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003063380",
    "cdCat01": "0018030",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "特定サービス産業実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003063380"
  },
  "denominator": "none",
  "surveyId": "specified-service-industries-survey",
  "seriesEnd": {
    "lastYear": 2009,
    "reason": "2018年・2014年の調査の県別の表は値が伏せられた県が多く、順位が付けられる25県に届かない"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2009,
    "to": 2009
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
