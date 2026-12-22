import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const radiationTherapyHospitalCount: MetricConfig = {
  "key": "radiation-therapy-hospital-count",
  "title": "放射線治療をする病院数",
  "subtitle": "体外照射",
  "description": "体の外から放射線を当てる治療を行っている病院の数。",
  "note": "2023年10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024874",
    "cdTab": "53",
    "cdCat01": "11",
    "cdCat03": "1",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024874"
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
