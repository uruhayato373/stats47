import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const endocrineMetabolicDiseaseDeathCount: MetricConfig = {
  "key": "endocrine-metabolic-disease-death-count",
  "title": "内分泌・栄養・代謝の病気による死亡者数",
  "description": "人口動態調査の死因分類で「内分泌、栄養及び代謝疾患」とされた人の数。糖尿病を含む。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。年齢構成の違いは調整していない実数。2017年に死因の分類の基準が変わったため、2016年以前の値は載せていない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "cdCat02": "04000",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411701"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2017,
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
  "isActive": true
};
