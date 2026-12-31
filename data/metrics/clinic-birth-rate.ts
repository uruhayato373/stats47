import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const clinicBirthRate: MetricConfig = {
  "key": "clinic-birth-rate",
  "title": "診療所で生まれた子の割合",
  "description": "生まれた子のうち、出生の場所が診療所だった子の割合。",
  "note": "日本における日本人が対象で、母の住所がある都道府県で数える。診療所は入院ベッドが19床以下の医療機関で、産科の医院やクリニックが含まれる。",
  "unit": "％",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003411601",
    "cdTab": "10350",
    "cdCat01": "001200",
    "displayName": "人口動態統計",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003411601"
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
  "isActive": true
};
