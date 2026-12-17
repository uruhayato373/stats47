import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const avgSavingsRateWorkerHouseholds: MetricConfig = {
  "key": "avg-savings-rate-worker-households",
  "title": "平均貯蓄率",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L02734",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1975,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0002070003",
        "cdTab": "01",
        "cdCat01": "252",
        "cdCat02": "04",
        "displayName": "家計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0002070003",
      },
      "areaRemap": "kakei-capital-city",
      "reason": "社会・人口統計体系に2025年の値が未反映のため、家計調査 年次の用途分類（総数・0002070003）の県庁所在市の値から直接取る。二人以上の世帯のうち勤労者世帯の平均貯蓄率。2008〜2024年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み。2007年までは同じ表の「農林漁家世帯を除く」の区分で一致する別定義 (2026-12-17)。県庁所在市の値を都道府県コードへ写す (社会・人口統計体系と同じ扱い)。",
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
