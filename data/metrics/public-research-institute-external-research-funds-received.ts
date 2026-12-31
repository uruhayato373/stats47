import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const publicResearchInstituteExternalResearchFundsReceived: MetricConfig = {
  "key": "public-research-institute-external-research-funds-received",
  "title": "自治体の研究機関が外部から受け入れた研究費",
  "description": "都道府県や市町村が運営する研究機関 (試験場や研究所など) が、国や企業などの外部から受け取った研究費。",
  "note": "地方独立行政法人が運営する研究機関は含まないため、公立の研究所を法人にした都道府県は小さく出る。年は調査の年で、金額はその前の年度の1年間の値。",
  "unit": "百万円",
  "category": "educationsports",
  "source": {
    "kind": "estat",
    "statsDataId": "0003321925",
    "cdTab": "0061",
    "cdCat01": "0070",
    "cdCat02": "0600",
    "displayName": "科学技術研究調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0003321925"
  },
  "denominator": "none",
  "surveyId": "science-technology-research-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2000,
    "to": 2026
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "百万円/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
