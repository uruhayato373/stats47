import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の歳出に占める生活保護費の割合。市区町村の保護率は e-Stat に無い (被保護者調査は都道府県・政令市・中核市まで) ので、財政の負担の大きさで比べる (GROWTH-MUNI C1 2026-12-26) */
export const publicAssistanceExpenseRatioMunicipal: MetricConfig = {
  "key": "public-assistance-expense-ratio-municipal",
  "title": "歳出に占める生活保護費の割合",
  "subtitle": "市町村財政",
  "description": "市区町村の歳出決算総額のうち、目的別歳出の生活保護費が占める割合。",
  "note": "生活保護を受ける人の割合（保護率）ではない。福祉事務所を置かない町村では都道府県が生活保護を行うため生活保護費がほとんど無く、0円の自治体は順位の対象外。算出：stats47。",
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
      "dependencies": ["public-assistance-purpose-expense-municipal (D3203034)", "total-expenditure-municipal (D3203)"],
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
    "numeratorKey": "public-assistance-purpose-expense-municipal",
    "denominatorKey": "total-expenditure-municipal",
    "scaleFactor": 100,
    "description": "生活保護費を、同じ年度の歳出決算総額で割って100を掛ける。",
  },
  "isActive": true,
};
