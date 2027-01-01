import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const arrhythmiaDeathCount: MetricConfig = {
  "key": "arrhythmia-death-count",
  "title": "不整脈による死亡者数",
  "subtitle": "2017年からの分類",
  "description": "人口動態調査の死因簡単分類で、死因が「不整脈及び伝導障害」に分類された人の数。",
  "note": "亡くなった人の住所がある都道府県で数えた日本人の実数。年齢構成の違いは調整していない。伝導障害を含む。2017年に死因の分類の基準が変わったため、2016年以前の値は分けて載せている。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701",
    "cdCat02": "09206"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003412081",
    "cdCat01": "00100",
    "cdCat02": "Se19",
    "cdTab": "10100",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003412081"
  },

  "surveyId": "vital-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2017,
      2018,
      2019,
      2020,
      2021,
      2022,
      2023,
      2024
    ]
  },
  "yearExclusions": [
    {
      "years": [
        2014,
        2015,
        2016
      ],
      "kind": "definition-change",
      "reason": "2017年に死因の分類がICD-10の2003年版から2013年版に変わり、厚生労働省が同じ死亡票を新旧の分類で比べた結果では旧分類を100としてこの死因が88.7になるため、2016年以前とは比べられない（https://www.mhlw.go.jp/toukei/list/dl/icd_2013_eikyo.pdf）"
    }
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
