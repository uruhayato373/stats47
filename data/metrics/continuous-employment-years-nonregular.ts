import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const continuousEmploymentYearsNonregular: MetricConfig = {
  "key": "continuous-employment-years-nonregular",
  "title": "非正規の人が今の勤め先で働いている平均年数",
  "description": "非正規の職員・従業員が現在の勤め先で働き始めてから調査時点までの期間の平均 (平均継続就業期間)。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。途中で勤務地や職種が変わっても、同じ勤め先なら通算する。パート・アルバイト・派遣社員・契約社員などを含む。",
  "unit": "年",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008480",
    "cdTab": "004-2022",
    "cdCat01": "0",
    "cdCat02": "322",
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008480"
  },
  "denominator": "none",
  "surveyId": "employment-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2022,
    "to": 2022
  },
  "yearFormat": "calendar",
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
  "isActive": true,
};
