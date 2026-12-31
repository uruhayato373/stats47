import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const fisheryDistrictSeafoodDirectShopCount: MetricConfig = {
  "key": "fishery-district-seafood-direct-shop-count",
  "title": "漁業地区にある水産物直販店の数",
  "description": "漁業地区にある、水産物を直接販売する店の数。",
  "note": "海に面した都道府県の漁業地区を対象に数えた値で、漁業地区の外にあるものは含まない。",
  "unit": "施設",
  "category": "tourism",
  "source": {
    "kind": "estat",
    "statsDataId": "0003259232",
    "cdCat01": "160",
    "displayName": "漁業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003259232"
  },
  "denominator": "none",
  "surveyId": "fishery-census",
  "seriesEnd": {
    "lastYear": 2003,
    "reason": "e-Stat のデータベースに、この項目の2003年より後の都道府県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2003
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
    "isCalculated": false
  },
  "isActive": true
};
