import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const shintoTeacherCount: MetricConfig = {
  "key": "shinto-teacher-count",
  "title": "神道系の宗教教師の数",
  "description": "神道系の宗教法人に係わる教師（神職など、教えを広める立場の人）の数です。",
  "note": "年度は調査の年度で、前の年の12月31日時点の数です。学校の教員ではありません。教師の資格や呼び方は宗教団体ごとに異なります。岡山県は2018年度、長野県は2021年度に前の年度から大きく減り、千葉県は2022年度だけ多くなっているため、年度をまたぐ比較には注意が要ります。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003282941",
    "cdCat02": "110",
    "cdCat03": "100",
    "areaAxis": {
      "axis": "cat01",
      "scheme": "name"
    },
    "displayName": "宗教統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003282941"
  },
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true,
};
