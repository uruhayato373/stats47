import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalPriceRegionalDifferenceIndexOverallExclFreshFood: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2007, "reason": "全国物価統計調査は 2007 年の調査を最後に終わり、以後は小売物価統計調査に統合された" },
  "key": "national-price-regional-difference-index-overall-excl-fresh-food",
  "title": "全国物価地域差指数",
  "subtitle": "総合（生鮮食品を除く）",
  "unit": "指数",
  "note": "全国平均を 100 とした指数 (全国物価統計調査)",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C5202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
