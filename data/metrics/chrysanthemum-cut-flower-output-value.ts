import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const chrysanthemumCutFlowerOutputValue: MetricConfig = {
  "key": "chrysanthemum-cut-flower-output-value",
  "title": "きく(切り花)の産出額",
  "description": "切り花のきくの1年間の産出額。",
  "unit": "億円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001873371",
    "cdCat02": "002",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "花木等生産状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001873371"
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
        "statsDataId": "0003313604",
        "cdCat01": "002",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003313604"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348668",
        "cdCat01": "002",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348668"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ定義で載せた前の回の表から補う"
    },
    {
      "years": [
        2014
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003348655",
        "cdCat01": "002",
        "displayName": "花木等生産状況調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003348655"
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
