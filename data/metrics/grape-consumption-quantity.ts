import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const grapeConsumptionQuantity: MetricConfig = {
  "key": "grape-consumption-quantity",
  "title": "ぶどう消費量",
  "note": "値は都道府県庁所在市（二人以上世帯）の年間値で、県全体の値ではない。",
  "unit": "g",
  "category": "economy",
  "source": {
    "kind": "kakei-chousa",
    "filter": {
      "source": {
        "name": "家計調査",
        "url": "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00200561",
      },
      "statsDataId": "0004023606",
      "cdCat01": "010610070",
      "cdCat02": "03",
    },
    "displayName": "家計調査",
    "url": "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00200561",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2007,
    "to": 2025,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
  },
  "seoTitle": "ぶどう消費量ランキング 1位は愛知県｜県庁所在市の二人以上世帯",
  "seoDescription": "ぶどう消費量1位の地域はどこ？2025年家計調査（二人以上世帯）における県庁所在市のぶどう消費量ランキング。1位の愛知県（3,272g）など各都市の値を比較できます。",
  "isActive": true,
};
