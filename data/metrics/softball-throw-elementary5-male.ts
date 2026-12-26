import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const softballThrowElementary5Male: MetricConfig = {
  "isActive": true,
  "key": "softball-throw-elementary5-male",
  "title": "ソフトボール投げの平均記録",
  "subtitle": "小学5年・男子",
  "description": "ソフトボール投げの距離の平均。公立学校の小学5年男子が対象。",
  "note": "公立学校の児童・生徒が対象。2011年度と2020年度は調査が中止された。2010年度と2012年度は一部の学校を選んだ調査で、ほかの年度とは対象の範囲が違う。",
  "unit": "m",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010109",
    "cdCat01": "I423101",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2024
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": [
      {
        "type": "series",
        "metric": "softball-throw-elementary5-female",
        "label": "女子"
      }
    ]
  }
};
