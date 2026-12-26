import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const singlePersonHouseholdRatio: MetricConfig = {
  "key": "single-person-household-ratio",
  "title": "単独世帯割合",
  "description": "国勢調査の一般世帯数に占める、世帯人員が1人の単独世帯数の割合。",
  "note": "一般世帯には一戸を構える単身者のほか、間借り・下宿の単身者や会社などの寄宿舎・独身寮に住む単身者を含む。施設等の世帯は分母に含まれない。",
  "unit": "％",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A06205",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  // 社会・人口統計体系の市区町村の割合の表には単独世帯割合が無いので、同じ基礎データの単独世帯数を一般世帯数で割る
  "citySource": {
    "kind": "estat",
    "statsDataId": "0000020201",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": ["A810105"],
      "denominatorCodes": ["A710101"],
    },
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "years": [
      1980,
      1985,
      1990,
      1995,
      2000,
      2005,
      2010,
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
        "statsDataId": "0004065865",
        "cdTab": "2025_16",
        "cdCat01": "0",
        "cdCat02": "00",
        "axisRatio": {
          "axis": "cat03",
          "numeratorCodes": [
            "3",
          ],
          "denominatorCodes": [
            "0",
          ],
        },
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004065865",
      },
      "reason": "社会・人口統計体系に令和7年国勢調査（2026-09-29公表）が未反映のため、国勢調査の表（0004065865）から直接取る。一般世帯数に占める単独世帯の割合。分子と分母は同じ表の世帯の家族類型（小数1桁に丸める）。2020年は旧表 0003445105 の同じ定義と47都道府県の全値が社会・人口統計体系と一致することを確認済み (2026-12-17)。",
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
    "decimalPlaces": 2,
  },
  "calculation": {
    "isCalculated": false,
  },
  "isActive": true,
};
