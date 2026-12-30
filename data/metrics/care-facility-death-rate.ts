import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const careFacilityDeathRate: MetricConfig = {
  "key": "care-facility-death-rate",
  "title": "介護医療院・老健施設で亡くなった人の割合",
  "description": "亡くなった人のうち、死亡した場所が「介護医療院・介護老人保健施設」だった人の割合。",
  "note": "亡くなった人の住所がある都道府県で数えた、日本人についての割合。介護医療院は2018年度に始まった施設で、病院などの療養病床から移った分があるため、前後の年の比較には注意する。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411653",
    "cdTab": "10350",
    "cdCat01": "001300",
    "displayName": "人口動態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411653"
  },
  "denominator": "none",
  "surveyId": "vital-statistics",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2014,
    "to": 2024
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
  "isActive": true,
};
