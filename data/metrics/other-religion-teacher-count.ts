import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const otherReligionTeacherCount: MetricConfig = {
  "key": "other-religion-teacher-count",
  "title": "諸教の宗教教師の数",
  "description": "神道・仏教・キリスト教のどれにも入らない諸教の宗教団体の教師(僧侶・神職・牧師など、教えを広め儀式を行う人)の数。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003282941",
    "cdCat02": "140",
    "cdCat03": "100",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "宗教統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003282941"
  },
  "denominator": "none",
  "surveyId": "religious-yearbook",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2016,
    "to": 2025
  },
  "yearFormat": "fiscal",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateBlues",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 1,
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
