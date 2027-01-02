import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const residentForeignerJuneOtherNationality: MetricConfig = {
  "key": "resident-foreigner-june-other-nationality",
  "title": "在留外国人数",
  "subtitle": "その他の国籍・地域・6月末",
  "description": "6月末の在留外国人（中長期在留者と特別永住者）のうち、国籍・地域が中国、台湾、韓国、フィリピン、ブラジル、ベトナム、ネパール、米国のどれでもない人の数。",
  "note": "6月末の値で、12月末の在留外国人数とは時点が異なる。住んでいる市区町村ごとに数えた値で、国勢調査の外国人人口とは数え方が異なる。表の区分は時期によって変わり、この区分はペルーと朝鮮を含む。",
  "unit": "人",
  "category": "international",
  "source": {
    "kind": "estat",
    "statsDataId": "0003147283",
    "cdTab": "101",
    "cdCat01": "960",
    "displayName": "在留外国人統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003147283"
  },
  "surveyId": "foreign-residents-statistics",
  "entities": [
    "city"
  ],
  "years": {
    "years": [
      2017
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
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
