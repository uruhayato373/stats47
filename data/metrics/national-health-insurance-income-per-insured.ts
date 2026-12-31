import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nationalHealthInsuranceIncomePerInsured: MetricConfig = {
  "key": "national-health-insurance-income-per-insured",
  "title": "国民健康保険の加入者1人当たりの所得",
  "description": "市町村の国民健康保険の被保険者1人当たりの、保険料の計算に使う所得（旧ただし書き方式の課税標準額）。",
  "note": "市町村の国民健康保険の値で、国民健康保険組合は含まない。抽出した世帯・被保険者の調査による推計値。前年の所得で、世帯の手取り額ではない。",
  "unit": "千円",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0003404481",
    "cdCat01": "310",
    "cdCat02": "100",
    "displayName": "国民健康保険実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003404481"
  },
  "denominator": "none",
  "surveyId": "national-health-insurance-survey",
  "seriesEnd": {
    "lastYear": 2019,
    "reason": "e-Stat のデータベースに2019年度より後の県別の表が無い"
  },
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2015,
    "to": 2019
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
