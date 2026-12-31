import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const occupationGroupTransportOperatorsAnnualBonus: MetricConfig = {
  "key": "occupation-group-transport-operators-annual-bonus",
  "title": "輸送・機械運転の仕事の年間賞与",
  "description": "企業規模10人以上の事業所の一般労働者（短時間労働者を除く）のうち、輸送・機械運転の仕事に就く人の、前年1年間の賞与など特別に支払われた給与の平均（男女計）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445759",
    "cdTab": "44",
    "cdCat01": "01",
    "cdCat02": "090",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445759"
  },
  "denominator": "none",
  "surveyId": "wage-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2020,
    "to": 2023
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
  "isActive": true
};
