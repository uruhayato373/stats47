import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicJuniorHighSchoolWoodenBuildingFloorArea: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2006, "reason": "社会・人口統計体系に収録された公共施設状況調の学校施設の項目は 2006 年度で終わっている" },
  "key": "public-junior-high-school-wooden-building-floor-area",
  "title": "中学校木造校舎面積",
  "subtitle": "公立",
  "unit": "m²",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010105",
    "cdCat01": "E3203",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential"
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
