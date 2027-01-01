import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const mixedUseDwellingHousingStarts: MetricConfig = {
  "key": "mixed-use-dwelling-housing-starts",
  "title": "店舗などと併用する住宅の着工戸数",
  "description": "着工した新設住宅のうち、店舗や事務所などと一体になった併用住宅の戸数。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "戸",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003114521",
    "cdTab": "18",
    "cdCat01": "11",
    "cdCat02": "13",
    "cdCat03": "11",
    "cdCat04": "12",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114521"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0003114542",
    "cdTab": "19",
    "cdCat01": "11",
    "cdCat02": "13",
    "cdCat03": "11",
    "cdCat04": "11",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003114542"
  },
  "cityYearExclusions": [
    {
      "years": [2019],
      "kind": "value-error",
      "reason": "市区町村の表 0003114542 は2019年だけ25県の行がずれていて、県の表 0003114521 の値と合わない"
    }
  ],
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2011,
    "to": 2024
  },
  "yearFormat": "calendar",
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
        "unit": "戸/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
