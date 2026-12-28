import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

/** 市区町村の中学校1校当たり生徒数。学校数・生徒数の実数の順位は人口の多さをほぼ写すので、学校の規模で比べる (GROWTH-MUNI C1 2026-12-26) */
export const juniorHighSchoolStudentsPerSchoolCity: MetricConfig = {
  "key": "junior-high-school-students-per-school-city",
  "title": "中学校生徒数",
  "subtitle": "1校当たり",
  "denominator": { "kind": "other", "per": 1, "counter": "校" },
  "description": "市区町村にある中学校の生徒数を、同じ年度の中学校数で割った、1校当たりの生徒数。",
  "note": "国公私立の合計。小中一貫の9年制の義務教育学校は別の学校種なので含まない。中学校が無い自治体（義務教育学校だけを置く自治体を含む）は値なし。学級の人数や教員1人当たりの生徒数とは異なる。算出：stats47。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "external",
    "fetcherKey": "calculated",
    "config": {
      "source": {
        "name": "総務省統計局「社会・人口統計体系」市区町村データ",
        "url": "https://www.stat.go.jp/data/ssds/index.htm",
      },
      "dependencies": ["junior-high-school-students-count (E3501)", "junior-high-school-count (E3101)"],
    },
    "displayName": "社会・人口統計体系（学校基本調査）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "city",
  ],
  "years": { "from": 1980, "to": 2024 },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": true,
    "type": "ratio",
    "numeratorKey": "junior-high-school-students-count",
    "denominatorKey": "junior-high-school-count",
    "scaleFactor": 1,
    "description": "中学校の生徒数を、同じ年度の中学校数で割る。",
  },
  "isActive": true,
};
