import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const ratioNeverMarried15Plus: MetricConfig = {
  "key": "ratio-never-married-15-plus",
  "title": "未婚者割合",
  "subtitle": "15歳以上総数",
  "description": "国勢調査の15歳以上人口に占める、まだ結婚したことのない人の割合。",
  "note": "配偶関係は届出の有無ではなく実際の状態で区分する。死別・離別後に独身の人は未婚ではなく、それぞれ死別・離別に分類される。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A0411001",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      2015,
      2020,
      2025,
    ],
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004066019",
        "cdTab": "2025_01",
        "cdCat01": "0",
        "cdCat02": "0",
        "cdCat04": "00",
        "axisRatio": { "axis": "cat03", "numeratorCodes": ["1"], "denominatorCodes": ["1", "2", "3", "4"] },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004066019",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004066019）の実数から率を作る。旧表 0003445236 の同じ分類 (未婚 ÷ 配偶関係「不詳」を除く総数・15歳以上) で市区町村 1909/1910 が小数 1 桁の誤差内で一致 (社会・人口統計体系は小数 5 桁・取り込みの率は小数 1 桁に丸める)。差の 1 地域は浜松市天竜区 (22140) (2026-12-17)。",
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
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "ratio-never-married-15-plus-male-age-20-24",
        "label": "男性・20〜24歳",
      },
      {
        "type": "series",
        "metric": "ratio-never-married-15-plus-female-age-20-24",
        "label": "女性・20〜24歳",
      },
    ],
  },
  "isActive": true,
};
