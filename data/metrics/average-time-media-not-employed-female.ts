import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const averageTimeMediaNotEmployedFemale: MetricConfig = {
  "isActive": true,
  "key": "average-time-media-not-employed-female",
  "title": "テレビ・ラジオ・新聞・雑誌の平均時間",
  "subtitle": "無業者・女性",
  "unit": "分",
  "category": "population",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010113",
    "cdCat01": "M320202",
    "displayName": "社会・人口統計体系",
    "url": "https://www.stat.go.jp/data/ssds/index.htm"
  },
  "entities": [
    "prefecture"
  ],
  "years": "all",
  "yearFormat": "calendar",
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
