import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const interactiveWhiteboardClassroomRateHighSchool: MetricConfig = {
  "isActive": true,
  "seriesEnd": { "lastYear": 2017, "reason": "社会・人口統計体系の「普通教室の電子黒板整備率」は 2017 年度だけで、2018 年度からは大型提示装置の整備率に切り替わった" },
  "key": "interactive-whiteboard-classroom-rate-high-school",
  "title": "普通教室の電子黒板整備率",
  "subtitle": "高等学校",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0000010105",
    "cdCat01": "E9416",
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false,
    "normalizationOptions": []
  }
};
