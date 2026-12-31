import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mentalBehavioralDisorderDeathCount: MetricConfig = {
  "key": "mental-behavioral-disorder-death-count",
  "title": "精神や行動の障害による死亡者数",
  "description": "人口動態調査の死因分類で「精神及び行動の障害」とされた人の数。血管性及び詳細不明の認知症を含む。",
  "note": "日本における日本人が対象で、亡くなった人の住所がある都道府県で数える。年齢構成の違いは調整していない実数。アルツハイマー病は神経系の病気に分類されるため含まない。2017年に死因の分類の基準が変わったため、2016年以前の値は載せていない。",
  "unit": "人",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411701",
    "cdTab": "10100",
    "cdCat01": "00100",
    "cdCat02": "05000",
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
