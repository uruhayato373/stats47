import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const painlessDeliveryRateClinic: MetricConfig = {
  "key": "painless-delivery-rate-clinic",
  "title": "診療所の分娩のうち無痛分娩の割合",
  "description": "一般診療所で扱った分娩のうち、帝王切開を除く無痛分娩だった割合。",
  "note": "一般診療所の所在地で数える。3年に1度の詳しい調査（2020年）の値。9月の1か月間の件数。分娩を扱う診療所が少ない県は値の振れが大きい。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004002126",
    "cdTab": "10",
    "cdCat03": "1",
    "axisRatio": {
      "axis": "cat01",
      "numeratorCodes": [
        "230"
      ],
      "denominatorCodes": [
        "190"
      ]
    },
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "医療施設調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004002126"
  },
  "denominator": "none",
  "surveyId": "medical-facility-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2020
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
