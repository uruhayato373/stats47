import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const groundCoverPlantPlantedArea: MetricConfig = {
  "key": "ground-cover-plant-planted-area",
  "title": "地被植物(地面を覆う草花)の作付面積",
  "description": "地面を覆う草花を出荷用に育てている面積。",
  "note": "花木等生産状況調査の値。値が無い県は、生産が無いか公表されていない。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001873372",
    "cdCat02": "013",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "花木等生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001873372"
  },
  "denominator": "none",
  "surveyId": "flower-tree-production-survey",
  "supplementalSources": [
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348669",
        "cdCat01": "015",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348669"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348656",
        "cdCat01": "015",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348656"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2018
    ]
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
