import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cpiChangeRateCultureRecreation: MetricConfig = {
  "key": "cpi-change-rate-culture-recreation",
  "title": "消費者物価指数変化率",
  "subtitle": "教養娯楽",
  "unit": "％",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010212",
    "cdCat01": "#L04112",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 1976,
    "to": 2025,
  },
  "supplementalSources": [
    {
      "years": [2025],
      "source": {
        "kind": "estat",
        "statsDataId": "0004052037",
        "cdTab": "2",
        "cdCat01": "0122",
        "timeScope": "annual",
        "displayName": "消費者物価指数（2025年基準）",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004052037",
      },
      "areaRemap": "capital-city-code",
      "reason": "社会・人口統計体系に2025年の値が未反映のため、消費者物価指数（2025年基準・0004052037）の年平均の前年比（教養娯楽）から直接取る。市区町村コードの県庁所在市を都道府県コードへ写す (社会・人口統計体系と同じ扱い)。2014〜2024年は47都道府県の全セルが社会・人口統計体系の値と一致することを確認済み (2026-12-17)。",
    },
  ],
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateRdBu",
    "colorSchemeType": "diverging",
    "divergingMidpoint": "zero",
    "isReversed": false,
    "isSymmetrized": false,
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1,
  },
  "calculation": {
    "isCalculated": false,
  },
  "seoTitle": "消費者物価指数対前年変化率（教養娯楽）",
  "isActive": true,
};
