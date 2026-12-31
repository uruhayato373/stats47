import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ischemicHeartDiseaseDeathCount: MetricConfig = {
  "key": "ischemic-heart-disease-death-count",
  "title": "虚血性心疾患による死亡者数",
  "description": "死因が急性心筋梗塞か、その他の虚血性心疾患 (狭心症など) とされた人の数の合計。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。年齢構成の違いは調整していない実数。2017年に死因の分類の基準が変わったため、2016年以前の値は載せていない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "axisSum": {
      "axis": "cat02",
      "codes": [
        "09202",
        "09203"
      ]
    },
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
