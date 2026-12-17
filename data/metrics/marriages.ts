import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const marriages: MetricConfig = {
  "key": "marriages",
  "title": "婚姻件数",
  "description": "人口動態調査で、各年1月1日から12月31日までに日本国内の市区町村長へ届け出られた婚姻の件数。",
  "note": "暦年の届出件数であり、婚姻している人の総数や婚姻率ではない。",
  "unit": "組",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010101",
    "cdCat01": "A9101",
    "displayName": "人口動態統計",
    "url": "https://www.mhlw.go.jp/toukei/list/81-1.html",
  },
  "entities": [
    "prefecture",
    "city",
  ],
  "years": {
    "from": 1975,
    "to": 2024,
  },
  "supplementalSources": [
    {
      "years": [2024],
      "source": {
        "kind": "estat",
        "statsDataId": "0003411562",
        "cdCat01": "00270",
        "displayName": "人口動態調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003411562",
      },
      "entities": [
        "prefecture",
      ],
      "reason": "社会・人口統計体系に2024年の値が未反映のため、人口動態調査 確定数 (0003411562・都道府県別にみた人口動態総覧) の「婚姻件数」から直接取る。2014〜2023年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17)。市区町村の表は都道府県の値だけの補完なので市区町村の2024年は補わない。",
    },
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    "isReversed": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0,
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "組/10万人",
        "decimalPlaces": 1,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "組/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
