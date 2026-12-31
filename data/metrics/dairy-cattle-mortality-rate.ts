import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const dairyCattleMortalityRate: MetricConfig = {
  "key": "dairy-cattle-mortality-rate",
  "title": "乳用牛の死亡率",
  "description": "家畜共済に加入した乳用牛のうち、1年度に死亡した頭数の割合。",
  "note": "家畜共済の加入分から計算した値。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0003225891",
    "cdCat01": "0010",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "0020"
      ],
      "denominatorCodes": [
        "0010"
      ]
    },
    "displayName": "産業廃棄物排出・処理状況調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003225891"
  },
  "denominator": "none",
  "surveyId": "industrial-waste-survey",
  "seriesEnd": {
    "lastYear": 2014,
    "reason": "e-Stat のデータベースに2014年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2010,
    "to": 2014
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateReds",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
