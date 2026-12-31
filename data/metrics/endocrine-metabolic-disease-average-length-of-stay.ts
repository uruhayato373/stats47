import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const endocrineMetabolicDiseaseAverageLengthOfStay: MetricConfig = {
  "key": "endocrine-metabolic-disease-average-length-of-stay",
  "title": "内分泌・栄養・代謝の病気の平均在院日数",
  "description": "内分泌・栄養・代謝の病気で入院し退院した患者の平均在院日数。",
  "note": "退院患者の住所がある都道府県で集計した値で、病院と一般診療所の合計。9月に退院した患者の抽出調査のため、県の値は振れが大きく、小さな順位の差に意味は無い。調査の年ごとに県の順位が大きく入れ替わる項目。",
  "unit": "日",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026126",
    "cdTab": "42",
    "cdCat01": "13",
    "cdCat02": "1",
    "areaAxis": {
      "axis": "cat03",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026126"
  },
  "denominator": "none",
  "surveyId": "patient-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2023,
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
