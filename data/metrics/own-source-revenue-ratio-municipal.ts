import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の自主財源比率。金額の順位は人口の多さをほぼ写すので、歳入に占める割合で比べる (GROWTH-MUNI C1 2026-12-26)。都道府県版は self-financing-ratio */
export const ownSourceRevenueRatioMunicipal: MetricConfig = {
  "key": "own-source-revenue-ratio-municipal",
  "title": "自主財源比率",
  "subtitle": "市町村財政",
  "description": "市区町村の歳入決算総額のうち、地方税・使用料・寄附金・繰入金など自ら調達する自主財源が占める割合。",
  "note": "東京都の特別区は、固定資産税や法人の市町村民税を都が課税して財政調整交付金で配るので、市町村とは収入の構成が違う。ふるさと納税の寄附金や基金の取り崩しが多い年も高くなる。算出：stats47。",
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
      "dependencies": ["own-source-revenue-municipal (D3202)", "total-revenue-municipal (D3201)"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "from": 2000, "to": 2022 },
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
    "numeratorKey": "own-source-revenue-municipal",
    "denominatorKey": "total-revenue-municipal",
    "scaleFactor": 100,
    "description": "自主財源額を、同じ年度の歳入決算総額で割って100を掛ける。",
  },
  "isActive": true,
};
