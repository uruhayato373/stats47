import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const industryCompoundServicesAnnualBonus: MetricConfig = {
  "key": "industry-compound-services-annual-bonus",
  "title": "郵便局や農協など（複合サービス事業）の年間賞与",
  "description": "企業規模10人以上の事業所の一般労働者（短時間労働者を除く）のうち、複合サービス事業で働く人の、前年1年間の賞与など特別に支払われた給与の平均。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。税や社会保険料を引く前の額。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003426933",
    "cdTab": "12,44",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "01",
    "cdCat04": "98",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003426933"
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
