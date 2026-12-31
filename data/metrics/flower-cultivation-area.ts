import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const flowerCultivationArea: MetricConfig = {
  "key": "flower-cultivation-area",
  "title": "花きの作付面積",
  "description": "切り花・鉢もの・苗もの・花木などを合わせた花きの作付(収穫)面積。",
  "unit": "ha",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001873372",
    "cdCat02": "015",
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
        2016
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003313901",
        "cdCat01": "017",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313901"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348669",
        "cdCat01": "017",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348669"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348656",
        "cdCat01": "017",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348656"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    }
  ],
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年より後の花き・花木の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2014,
      2015,
      2016,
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
