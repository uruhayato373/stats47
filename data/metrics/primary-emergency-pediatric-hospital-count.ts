import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const primaryEmergencyPediatricHospitalCount: MetricConfig = {
  "key": "primary-emergency-pediatric-hospital-count",
  "title": "夜間・休日に軽症の子どもを診る病院数",
  "subtitle": "初期救急の小児科",
  "description": "夜間や休日に軽症の救急患者を診る一般病院のうち、小児科で対応する病院の数。",
  "note": "2023年10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。休日夜間急患センターなどの診療所は含まない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024850",
    "cdTab": "91",
    "cdCat01": "14",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024850"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
    "to": 2023
  },
  "yearFormat": "calendar",
  visualization: {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": { "conversionFactor": 1, "decimalPlaces": 0 },
  "calculation": {
    "isCalculated": false
  },
  "surveyId": "medical-facility-survey",
  "isActive": true,
};
