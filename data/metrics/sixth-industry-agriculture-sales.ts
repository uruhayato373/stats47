import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const sixthIndustryAgricultureSales: MetricConfig = {
  "key": "sixth-industry-agriculture-sales",
  "title": "6次産業農業生産関連事業体年間販売金額",
  "subtitle": "農産加工",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010103",
    "cdCat01": "C312701",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture",
  ],
  "years": "all",
  "supplementalSources": [
    {
      "years": [2023],
      "source": {
        "kind": "estat",
        "statsDataId": "0004038814",
        "cdCat02": "1001",
        "areaAxis": { "axis": "cat01", "scheme": "name" },
        "displayName": "6次産業化総合調査",
        "url": "https://www.maff.go.jp/j/tokei/kouhyou/rokujika/",
      },
      "reason": "社会・人口統計体系は2022年度で終わるため、元の調査の2023年度の表「農産加工 都道府県別 年間販売金額」から取る",
    },
  ],
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
        "denominator": { "kind": "population", "per": 1 },
        "unit": "百万円/人",
        "decimalPlaces": 2,
      }
    ]
  },
  "isActive": true,
};
