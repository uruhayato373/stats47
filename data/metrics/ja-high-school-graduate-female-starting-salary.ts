import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jaHighSchoolGraduateFemaleStartingSalary: MetricConfig = {
  "key": "ja-high-school-graduate-female-starting-salary",
  "title": "農協に採用された高卒女性の初任給",
  "description": "総合農協が新しく採用した高卒の女性の初任給の平均。",
  "note": "農業協同組合の一斉調査で調べた総合農協の集計。信用事業を行わない専門農協は含まない。",
  "unit": "万円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003388314",
    "areaAxis": {
      "axis": "area",
      "scheme": "name"
    },
    "valueScale": 0.1,
    "cdTab": "0140",
    "cdCat01": "100",
    "cdCat02": "130",
    "cdCat03": "140",
    "displayName": "農業協同組合及び同連合会一斉調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003388314"
  },
  "denominator": "none",
  "surveyId": "agricultural-cooperative-survey",
  "seriesEnd": {
    "lastYear": 2006,
    "reason": "e-Stat の累年表にある県別の値が2006年度までで、後の年の県別の値は収録していない。"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2003,
    "to": 2006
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
