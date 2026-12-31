import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const elementaryFullSchoolLunchRate: MetricConfig = {
  "key": "elementary-full-school-lunch-rate",
  "title": "完全給食を受けている小学生の割合",
  "subtitle": "公立小学校",
  "description": "公立小学校の児童のうち、主食・おかず・ミルクがそろった完全給食を受けている児童の割合。",
  "note": "公立の学校の値で、各年度の5月1日現在。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003348323",
    "cdTab": "120",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "100"
      ]
    },
    "displayName": "学校給食実施状況等調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003348323"
  },
  "denominator": "none",
  "surveyId": "school-lunch-survey",
  "seriesEnd": {
    "lastYear": 2018,
    "reason": "e-Stat のデータベースに2018年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "years": [
      2015,
      2016,
      2018
    ]
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
