import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const treatmentRateBreastFemaleGenitalDiseaseOutpatient: MetricConfig = {
  "key": "treatment-rate-breast-female-genital-disease-outpatient",
  "title": "乳房や女性生殖器の病気の受療率（外来）",
  "subtitle": "外来患者の受療率",
  "description": "乳房や女性生殖器の病気で調査日に外来の診療を受けた患者の数を、人口10万人あたりで示した値。",
  "note": "分母は男性を含む人口。患者調査は抽出調査で、調査日の1日に受診した患者から推計した値。患者の住所がある都道府県で集計する。調査の年ごとに県の順位が大きく入れ替わる項目で、小さな差に意味は無い。",
  "unit": "人（人口10万対）",
  "category": "socialsecurity",
  "source": {
    "kind": "estat",
    "statsDataId": "0004026105",
    "cdTab": "9",
    "cdCat01": "50",
    "cdCat03": "4",
    "areaAxis": {
      "axis": "cat02",
      "scheme": "name"
    },
    "displayName": "患者調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004026105"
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
    "colorScheme": "interpolateReds",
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
