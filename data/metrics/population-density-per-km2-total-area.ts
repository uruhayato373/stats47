import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const populationDensityPerKm2TotalArea: MetricConfig = {
  "key": "population-density-per-km2-total-area",
  "title": "総面積1km²当たり人口密度",
  "denominator": { "kind": "area", "per": 1, "scope": "総" },
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A01201",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  // 市区町村は国勢調査の公表値 (人口密度) をそのまま使う。社会・人口統計体系の市区町村表には総面積当たりの系列が無い
  "citySource": {
    "kind": "estat",
    "statsDataId": "0004065882",
    "cdTab": "2025_48",
    "displayName": "国勢調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004065882",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 1975,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2020],
      "source": {
        "kind": "estat",
        "statsDataId": "0003445099",
        "cdTab": "2020_48",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003445099",
      },
      "reason": "市区町村の2020年は令和2年国勢調査の同じ表（人口密度）から取る。2025年は人口（0004065881）を面積（参考）で割った値と 1,912 市区町村で一致し、根室市だけは公表値が歯舞群島の面積を除いて計算されているため異なる (2026-12-26)。都道府県の値は変えない。",
      "entities": ["city"],
    },
  ],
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
