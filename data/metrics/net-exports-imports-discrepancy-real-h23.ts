import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const netExportsImportsDiscrepancyRealH23: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2018, "reason": "県民経済計算の平成23年基準の系列は 2018 年度までで、以後は平成27年基準に引き継がれた" },
  "key": "net-exports-imports-discrepancy-real-h23",
  "title": "財貨・サービスの移出入（純）・統計上の不突合・開差",
  "subtitle": "実質・平成23年基準",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C1417",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
