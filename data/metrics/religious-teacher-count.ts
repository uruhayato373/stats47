import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const religiousTeacherCount: MetricConfig = {
  "key": "religious-teacher-count",
  "title": "宗教教師の数",
  "description": "すべての系統の宗教団体の教師(僧侶・神職・牧師など、教えを広め儀式を行う人)の数。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003282941",
    "cdCat02": "150",
    "cdCat03": "100",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "宗教統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003282941"
  },
  "supplementalSources": [
    {
      "years": [
        2008,
        2009,
        2010,
        2011,
        2012,
        2013,
        2014,
        2015
      ],
      "source": {
        "kind": "estat",
        "statsDataId": "0003282963",
        "cdCat02": "140",
        "cdCat03": "100",
        "cdCat04": "100",
        "areaAxis": {
          "axis": "cat01",
          "scheme": "name"
        },
        "displayName": "宗教統計調査",
        "url": "https://www.e-stat.go.jp/dbview?sid=0003282963"
      },
      "reason": "主出典の表に無い年を、同じ項目を同じ単位で載せた別の回の表から補う (値のつながりを確認)"
    }
  ],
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
    "decimalPlaces": 0
  },
  "calculation": {
    "isCalculated": false
  },
  "isActive": true
};
