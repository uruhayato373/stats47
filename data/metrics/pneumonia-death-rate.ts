import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const pneumoniaDeathRate: MetricConfig = {
  "key": "pneumonia-death-rate",
  "title": "肺炎による死亡者数",
  "subtitle": "人口10万人当たり",
  "note": "2017年に死因の分類の規則が変わり、肺炎の死亡数が減る方向に動いた。2016年以前とはそのまま比べられない。",
  "denominator": { "kind": "population", "per": 100000 },
  "unit": "人",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411663",
    "cdCat01": "10200",
    "displayName": "人口動態調査",
    "url": "https://www.mhlw.go.jp/toukei/saikin/hw/jinkou/kakutei23/index.html",
  },
  "entities": [
    "prefecture",
  ],
  "years": {
    "from": 2015,
    "to": 2024,
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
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
  "groupKey": "pneumonia-death-count",
  "isActive": true,
};
