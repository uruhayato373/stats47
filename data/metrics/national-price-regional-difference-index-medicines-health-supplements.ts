import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPriceRegionalDifferenceIndexMedicinesHealthSupplements: MetricConfig = {
  "key": "national-price-regional-difference-index-medicines-health-supplements",
  "title": "全国物価地域差指数",
  "subtitle": "医薬品・健康保持用摂取品",
  "description": "全国物価統計調査の地域差指数のうち、医薬品・健康保持用摂取品の物価水準。",
  "note": "全国平均を100とした指数。2007年の公式の算式（フィッシャー類似算式）の値。以前の回の公表表は算式が違うため年をつないでいない。",
  "unit": "指数",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0003005926",
    "cdTab": "012",
    "cdCat01": "047",
    "displayName": "全国物価統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003005926"
  },
  "denominator": "none",
  "surveyId": "national-price-statistics-survey",
  "seriesEnd": {
    "lastYear": 2007,
    "reason": "全国物価統計調査は2007年の調査を最後に終わり、小売物価統計調査に統合された"
  },
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2007,
    "to": 2007
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
