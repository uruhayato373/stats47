import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const bodPollutionLoad: MetricConfig = {
  "key": "bod-pollution-load",
  "title": "BOD汚濁負荷量",
  "subtitle": "生化学的酸素要求量（BOD）の汚濁負荷量",
  "unit": "kg/日",
  "category": "safetyenvironment",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225562",
    "cdCat01": "100",
    "cdCat02": "120",
    "displayName": "水質汚濁物質排出量総合調査",
    "url": "https://www.env.go.jp/water/impure/index.html",
  },
  "entities": [
    "prefecture",
  ],
  "supplementalSources": [
    {
      "years": [2021],
      "source": {
        "kind": "retained-published",
        "ingest": "estat-files",
        "displayName": "環境省「水質汚濁物質排出量総合調査」",
        "url": "https://www.e-stat.go.jp/stat-search/files?toukei=00650203",
      },
      "entities": ["prefecture"],
      "reason": "この年は e-Stat に表計算ファイルでしか無い。estat-files の取り込みが台帳 estat.file-metrics のファイルから作る",
    },
  ],
  "years": {
    "years": [2011, 2013, 2015, 2017, 2019, 2021]
  },
  "yearFormat": "fiscal",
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
    "normalizationOptions": [
      {
        "denominator": { "kind": "population", "per": 100000 },
        "unit": "kg/日/10万人",
        "decimalPlaces": 2,
      },
      {
        "denominator": { "kind": "area", "per": 100 },
        "unit": "kg/日/100km²",
        "decimalPlaces": 2,
      },
    ],
  },
  "isActive": true,
};
