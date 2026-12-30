import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const genitourinaryDiseaseDeathCount: MetricConfig = {
  "key": "genitourinary-disease-death-count",
  "title": "腎臓・尿路・生殖器の病気による死亡者数",
  "description": "人口動態調査の死因簡単分類で、死因が「腎尿路生殖器系の疾患」に分類された人の数。",
  "note": "亡くなった人の住所がある都道府県で数えた日本人の実数。年齢構成の違いは調整していない。2017年に死因の分類の基準が変わったため、2016年以前との比較には注意する。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701",
    "cdCat02": "14000"
  },
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
  },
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
