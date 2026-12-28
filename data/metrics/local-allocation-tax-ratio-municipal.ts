import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の歳入に占める地方交付税の割合 (GROWTH-MUNI C1 2026-12-26)。都道府県版は local-allocation-tax-ratio-pref-finance */
export const localAllocationTaxRatioMunicipal: MetricConfig = {
  "key": "local-allocation-tax-ratio-municipal",
  "title": "歳入に占める地方交付税の割合",
  "subtitle": "市町村財政",
  "description": "市区町村の歳入決算総額のうち、国から交付される地方交付税（普通交付税と特別交付税など）が占める割合。",
  "note": "東京都の特別区は、固定資産税や法人の市町村民税を都が課税して財政調整交付金で配るので、市町村とは収入の構成が違う。普通交付税を受けない団体にも特別交付税が交付されるため、0％とは限らない。算出：stats47。",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["local-allocation-tax-municipal (D320108)", "total-revenue-municipal (D3201)"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "from": 1980, "to": 2022 },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "local-allocation-tax-municipal",
    "denominatorKey": "total-revenue-municipal",
    "scaleFactor": 100,
    "description": "地方交付税を、同じ年度の歳入決算総額で割って100を掛ける。",
  },
  "isActive": true,
};
