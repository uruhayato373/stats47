import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const commute60minPlusMainHouseholdRatio: MetricConfig = {
  "key": "commute-60min-plus-main-household-ratio",
  "title": "通勤時間が1時間以上の世帯の割合",
  "description": "家計を主に支える人が雇用者である主世帯のうち、その人の通勤時間が片道1時間以上の世帯の割合。通勤時間1時間～1時間30分未満と1時間30分以上の世帯数の合計を、総数で割って求めた。",
  "note": "2023年住宅・土地統計調査の値。標本調査の推計値で、市区と人口1万5千人以上の町村だけを集計する。小数1桁に丸めている。",
  "unit": "％",
  "category": "infrastructure",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010108",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": ["H740503", "H740504"],
      "denominatorCodes": ["H7405"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000010108",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020208",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": ["H740503", "H740504"],
      "denominatorCodes": ["H7405"],
    },
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.e-stat.go.jp/dbview?sid=0000020208",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2023,
    "to": 2023,
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
  },
  "isActive": true,
};
