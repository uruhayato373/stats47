import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const homeVisitMedicalClinicCount: MetricConfig = {
  "key": "home-visit-medical-clinic-count",
  "title": "訪問診療をする診療所数",
  "subtitle": "9月中に実施した一般診療所",
  "description": "9月の1か月に、自宅で療養する患者への訪問診療を行った一般診療所の数。",
  "note": "2023年10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。医療保険等による訪問診療を数える。病院と歯科診療所は含まない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026600",
    "cdTab": "10",
    "cdCat01": "28",
    "cdCat03": "1",
    "cdCat04": "33",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026600"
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
