import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const medianAge: MetricConfig = {
  "key": "median-age",
  "title": "年齢中位数",
  "unit": "歳",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A1231",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020201",
    "cdCat01": "A1231",
    "displayName": "社会・人口統計体系（市区町村データ・廃置分合処理済）",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 2010,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004065944",
        "cdTab": "2025_40",
        "cdCat01": "0",
        "cdCat02": "0",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065944",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065944）から直接取る (単一の分類)。2020年は旧表 0003445164 の同じ分類で社会・人口統計体系の値と市区町村 29/1910 一致を確認済み (2026-12-17)。残りは 浜松市天竜区 (22140) の 1 地域 (2020年の表に同じコードが無い)。 社会・人口統計体系は小数 1 桁、国勢調査の表は小数 5 桁で、1 桁に丸めると 1909/1910 一致。",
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
