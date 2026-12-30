import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const christianTeacherCount: MetricConfig = {
  "key": "christian-teacher-count",
  "title": "キリスト教系の宗教教師の数",
  "description": "キリスト教系の宗教法人に係わる教師（牧師や神父など、教えを広める立場の人）の数です。",
  "note": "年度は調査の年度で、前の年の12月31日時点の数です。学校の教員ではありません。教師の資格や呼び方は宗教団体ごとに異なります。神奈川県は、どの年度も2位の東京都の5倍以上あります。多くの県は数十人から数百人で、年度による増減の割合が大きくなります。",
  "unit": "人",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003282941",
    "cdCat02": "130",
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
