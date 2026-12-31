import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const forestryFamilyOfficerFemaleShare: MetricConfig = {
  "key": "forestry-family-officer-female-share",
  "title": "林業をする家族や役員に占める女性の割合",
  "description": "林業経営体で林業に従事した経営者、世帯員、役員のうち女性の割合。",
  "note": "林業経営体 (保有山林3ha以上で継続して手入れをする世帯や法人、作業を請け負う事業者など) の値。小さな山持ちは含まない。",
  "unit": "％",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0001926089",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "011"
      ],
      "denominatorCodes": [
        "003"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0001926089"
  },
  "citySource": {
    "kind": "estat",
    "statsDataId": "0002072892",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "1011"
      ],
      "denominatorCodes": [
        "1003"
      ]
    },
    "areaTables": "agri-census-2020-52",
    "displayName": "農林業センサス",
    "url": "https://www.e-stat.go.jp/dbview?sid=0002072892"
  },
  "denominator": "none",
  "surveyId": "agriculture-forestry-census",
  "entities": [
    "prefecture",
    "city"
  ],
  "years": {
    "from": 2020,
    "to": 2020
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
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
