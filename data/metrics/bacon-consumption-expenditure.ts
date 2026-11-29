import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const baconConsumptionExpenditure: MetricConfig = {
  "key": "bacon-consumption-expenditure",
  "title": "ベーコン消費支出額",
  "note": "値は都道府県庁所在市（二人以上世帯）の年間値で、県全体の値ではない。",
  "unit": "円",
  "category": "economy",
  "source": {
    "kind": "kakei-chousa",
    "filter": {
      "source": {
        "name": "家計調査",
        "url": "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00200561",
      },
      "statsDataId": "0004023605",
      "cdCat01": "010320030",
      "cdCat02": "03",
    },
    "displayName": "家計調査",
    "url": "https://www.e-stat.go.jp/stat-search/files?page=1&layout=datalist&toukei=00200561",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2000,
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
  "seoTitle": "ベーコン消費支出額ランキング 1位は山形県｜県庁所在市の二人以上世帯",
  "seoDescription": "ベーコンの支出額1位の地域はどこ？2025年家計調査（二人以上世帯）における県庁所在市のベーコン消費支出額ランキング。1位の山形県（3,208円）など各都市の値を比較できます。",
  "isActive": true,
};
