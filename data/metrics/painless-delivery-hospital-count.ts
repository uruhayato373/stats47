import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const painlessDeliveryHospitalCount: MetricConfig = {
  "key": "painless-delivery-hospital-count",
  "title": "無痛分娩を行った病院数",
  "subtitle": "9月中・帝王切開を除く",
  "description": "9月の1か月に無痛分娩を行った病院の数。",
  "note": "2023年10月1日現在。医療施設調査のうち3年に1度の詳しい調査の値。医療施設のある県で数える。診療所は含まない。青森・岩手・山梨・鳥取・高知は計数がなく、値を載せていない。",
  "unit": "施設",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004024871",
    "cdTab": "54",
    "cdCat01": "200",
    "cdCat03": "1",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004024871"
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
