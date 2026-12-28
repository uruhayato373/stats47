import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const regularExerciseRate20plus: MetricConfig = {
  "key": "regular-exercise-rate-20plus",
  "title": "適度に運動をしている人の割合",
  "subtitle": "20歳以上",
  "description": "20歳以上のうち、健康のために「適度に運動をするか身体を動かしている」と答えた人の割合。",
  "note": "2022年の大規模調査の値。入院している人は含まない。回答が不詳の人を含む総数に対する割合で、年齢の構成の違いはならしていない。人数は千人単位の推計値。当てはまるものをすべて選ぶ質問の1つで、運動の回数や時間は決められていない。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0002041071",
    "cdCat02": "110",
    "cdCat03": "1",
    "cdTab": "3170",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "160"
      ],
      "denominatorCodes": [
        "110"
      ]
    },
    "displayName": "国民生活基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002041071"
  },
  "denominator": "none",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 1 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "comprehensive-living-conditions-survey",
  "isActive": true,
};
