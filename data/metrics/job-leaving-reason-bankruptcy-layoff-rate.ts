import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const jobLeavingReasonBankruptcyLayoffRate: MetricConfig = {
  "key": "job-leaving-reason-bankruptcy-layoff-rate",
  "title": "会社の倒産や人員整理で仕事を辞めた人の割合",
  "subtitle": "過去5年の離職者に占める割合",
  "description": "調査前の約5年間に前の仕事を辞めた人 (転職して働いている人と、今は働いていない人)のうち、離職理由が「会社倒産・事業所閉鎖のため、または人員整理・勧奨退職のため」の人の割合。",
  "note": "2022年10月1日現在の就業構造基本調査 (標本調査) の推計値。2017年10月以降の離職が対象で、離職は直近の前の仕事について数える。辞めた当時ではなく、今住んでいる都道府県で数える。離職理由が不詳の人は分母から除く。",
  "unit": "％",
  "category": "laborwage",
  "source": {
    "kind": "estat",
    "statsDataId": "0004008546",
    "cdTab": "001-2022",
    "cdCat01": "0",
    "cdCat02": "0",
    "cdCat03": "0",
    "cdCat04": "0",
    "axisRatio": {
      "axis": "cat05",
      "numeratorCodes": [
        "01",
        "02"
      ],
      "denominatorCodes": [
        "01",
        "02",
        "03",
        "04",
        "05",
        "06",
        "07",
        "08",
        "09",
        "10",
        "11",
        "12",
        "13",
        "14",
        "15"
      ]
    },
    "displayName": "就業構造基本調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004008546"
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
    "colorScheme": "interpolateReds",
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
