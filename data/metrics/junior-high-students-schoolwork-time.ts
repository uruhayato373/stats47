import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const juniorHighStudentsSchoolworkTime: MetricConfig = {
  "key": "junior-high-students-schoolwork-time",
  "title": "中学生の学業時間",
  "description": "中学生（10歳以上の在学者）が学校の授業・予習・復習・宿題などに使った1日あたりの平均時間。",
  "note": "週全体の1日平均。県ごとの標本は小さく誤差が大きい。2021年調査は新型コロナウイルス感染症の流行期間にあたる。",
  "unit": "分",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003457319",
    "cdCat01": "1",
    "cdCat02": "0",
    "cdCat03": "2",
    "cdCat04": "0",
    "cdCat05": "06",
    "displayName": "社会生活基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003457319"
  },
  "denominator": "none",
  "surveyId": "social-life-basic-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2021,
    "to": 2021
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolatePurples",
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
