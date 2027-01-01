import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const employedPersonsEducationLearningSupportUpto2005Female: MetricConfig = {
  "isActive": true,
  "key": "employed-persons-education-learning-support-upto2005-female",
  "title": "就業者数",
  "subtitle": "教育、学習支援業・女性・2005年までの分類",
  "unit": "人",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010106",
    "cdCat01": "F232902",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "supplementalSources": [
    {
      "years": [
        2000
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0004008861",
        "cdCat01": "280",
        "cdCat02": "120",
        "cdTab": "334",
        "displayName": "国勢調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0004008861"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateOranges",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
