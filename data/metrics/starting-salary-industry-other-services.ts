import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const startingSalaryIndustryOtherServices: MetricConfig = {
  "key": "starting-salary-industry-other-services",
  "title": "警備・清掃・人材派遣などのサービス業の初任給",
  "description": "学校を卒業してサービス業に就職した人の、6月分の所定内給与額の平均（学歴計・男女計・企業規模10人以上）。",
  "note": "賃金構造基本統計調査の抽出調査による推計値で、事業所がある都道府県で数える。残業代と賞与は含まない。ここでのサービス業は、産業分類の「サービス業（他に分類されないもの）」を指す。",
  "unit": "千円",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0003445959",
    "cdCat01": "01",
    "cdCat02": "01",
    "cdCat03": "101",
    "displayName": "賃金構造基本統計調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003445959"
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
