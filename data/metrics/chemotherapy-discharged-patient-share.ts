import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const chemotherapyDischargedPatientShare: MetricConfig = {
  "key": "chemotherapy-discharged-patient-share",
  "title": "退院患者のうち抗がん剤などの化学療法を受けた人の割合",
  "description": "患者調査で、調査した月に退院した患者のうち、がんの化学療法を受けた人の割合。",
  "note": "病院などの所在地の県で数えた推計値。抽出調査のため、小さな差に意味は無い。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003031049",
    "cdTab": "26",
    "cdCat03": "1",
    "cdCat04": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "3"
      ],
      "denominatorCodes": [
        "1"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003031049"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "seriesEnd": {
    "lastYear": 2008,
    "reason": "e-Stat のデータベースに2008年より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
    "to": 2008
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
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
