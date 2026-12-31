import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicServiceEducationUseBuildingFloorAreaStarts: MetricConfig = {
  "key": "public-service-education-use-building-floor-area-starts",
  "title": "公務・文教用建築物の着工床面積",
  "description": "役所や学校などの公務・文教に使う建物の、着工した床面積の合計。",
  "note": "建築基準法の建築工事届をもとに数えた着工ベースの値。建物がある都道府県で数える。",
  "unit": "m²",
  "category": "construction",
  "source": {
    "kind": "estat",
    "statsDataId": "0003119709",
    "cdTab": "13",
    "cdCat01": "11",
    "cdCat02": "46",
    "displayName": "建築着工統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003119709"
  },
  "denominator": "none",
  "surveyId": "housing-starts-statistics",
  "seriesEnd": {
    "lastYear": 2002,
    "reason": "e-Stat の県別の値は2002年度まで。用途の区分はその後に産業の分類をもとにした区分に改められた"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1988,
    "to": 2002
  },
  "yearFormat": "fiscal",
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
        "unit": "m²/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
