import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageRemarriageAgeHusband: MetricConfig = {
  "key": "average-remarriage-age-husband",
  "title": "平均再婚年齢",
  "subtitle": "夫",
  "description": "再婚した夫が結婚生活に入ったときの年齢の平均。",
  "note": "その年に結婚生活に入り届け出た再婚の人が対象。日本における日本人の婚姻届を、夫の住所がある都道府県で数える。",
  "unit": "歳",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003413966",
    "cdCat01": "00010",
    "cdCat02": "00100",
    "cdCat03": "00120",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003413966"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の県別の平均再婚年齢が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2018
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
