import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の人口1人当たり地方債現在高 (GROWTH-MUNI C1 2026-12-26)。残高の実額の順位は人口の多さをほぼ写す */
export const localBondBalancePerCapitaMunicipal: MetricConfig = {
  "key": "local-bond-balance-per-capita-municipal",
  "title": "地方債現在高",
  "subtitle": "人口1人当たり・市町村財政",
  "denominator": { "kind": "population", "per": 1 },
  "description": "市区町村の年度末の地方債現在高（借入金の残高）を、同じ年度の1月1日の住民基本台帳人口で割った、住民1人当たりの額。",
  "note": "返済の一部は後の年度の地方交付税で補われるため、額がそのまま住民の負担になるわけではない。返済の重さは実質公債費比率・将来負担比率も合わせて見る。人口の少ない自治体は1つの事業でも大きく動く。残高の値が無い自治体は順位の対象外。算出：stats47。",
  "unit": "千円",
  "category": "administrativefinancial",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["local-bond-balance-municipal (D3205)", "resident-registry-population-total (A2301)"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "from": 2012, "to": 2022 },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "local-bond-balance-municipal",
    "denominatorKey": "resident-registry-population-total",
    "scaleFactor": 1,
    "description": "地方債現在高（千円）を、同じ年度の1月1日の住民基本台帳人口で割る。",
  },
  "isActive": true,
};
