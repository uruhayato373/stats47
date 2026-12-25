import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const crudeDeathRateFemale: MetricConfig = {
  "isActive": true,
  "key": "crude-death-rate-female",
  "title": "粗死亡率",
  "subtitle": "女性・人口千人当たり",
  "description": "1年間の女性の死亡数を女性の人口で割り、人口1,000人当たりで表した値。",
  "note": "年齢構成の違いを含む。高齢者の多い県ほど高く出る。",
  "denominator": { "kind": "population", "per": 1000, "scope": "女性" },
  "unit": "人口千対",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010201",
    "cdCat01": "#A0520402",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 1975,
    "to": 2023
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 2
  },
  "calculation": {
    "isCalculated": false
  }
};
