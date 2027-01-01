import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const femaleReligiousTeacherShare: MetricConfig = {
  "key": "female-religious-teacher-share",
  "title": "宗教教師に占める女性の割合",
  "description": "宗教団体の教師(僧侶・神職・牧師など)のうち、女性の割合。",
  "unit": "％",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003282963",
    "cdCat03": "100",
    "cdCat04": "100",
    "axisRatio": {
      "axis": "cat02",
      "numeratorCodes": [
        "120"
      ],
      "denominatorCodes": [
        "140"
      ]
    },
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "宗教統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003282963"
  },
  "denominator": "none",
  "surveyId": "religious-yearbook",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2008,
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
    "decimalPlaces": 1
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
