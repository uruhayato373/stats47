import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const departmentStoreWomensChildrensClothingRetailItemSales: MetricConfig = {
  "key": "department-store-womens-childrens-clothing-retail-item-sales",
  "title": "百貨店・総合スーパーの婦人・子供服・洋品の販売額",
  "description": "商業統計調査の品目別の集計で、百貨店・総合スーパーが販売した「婦人・子供服・洋品」の金額。",
  "note": "調査の前の1年間の販売額。値が伏せられた地域は順位に含まれない。",
  "unit": "百万円",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0003149508",
    "cdCat01": "0031000",
    "cdCat02": "56112",
    "displayName": "商業統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003149508"
  },
  "surveyId": "commercial-statistics",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "years": [
      2007,
      2014
    ]
  },
  "yearFormat": "calendar",
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "supplementalSources": [
    {
      "years": [
        2007
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003014455",
        "cdCat01": "030000000",
        "cdCat02": "55112",
        "displayName": "商業統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003014455"
      },
      "entities": [
        "prefecture",
        "city"
      ],
      "reason": "同じ品目の別の回の表の値を足す (商業統計調査の品目別の集計。値のつながりを確認)"
    }
  ],
  "denominator": "none",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
