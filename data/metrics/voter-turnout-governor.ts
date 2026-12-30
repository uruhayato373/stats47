import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const voterTurnoutGovernor: MetricConfig = {
  "key": "voter-turnout-governor",
  "title": "都道府県知事選挙投票率",
  "note": "統一地方選挙のときの投票率で、選挙のたびに対象の団体が変わる。知事選が統一地方選挙と同じ時期に無い県は含まない。2019年に値があるのは11都道府県。値の無い県は、出典で「データが得られない」とされている。出典: e-Stat「統計項目の定義 G 文化・スポーツ」https://www.e-stat.go.jp/koumoku/koumoku_teigi/G (2026-12-30 確認)",
  "unit": "％",
  "category": "administrativefinancial",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010107",
    "cdCat01": "G6306",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "years": [
      2007,
      2011,
      2015,
      2019,
    ],
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
    domain: { mode: "zero" },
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
