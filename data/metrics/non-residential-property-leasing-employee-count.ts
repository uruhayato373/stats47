import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const nonResidentialPropertyLeasingEmployeeCount: MetricConfig = {
  "key": "non-residential-property-leasing-employee-count",
  "title": "貸事務所・土地賃貸などの不動産賃貸業の従業者数",
  "description": "産業小分類「不動産賃貸業（貸家業、貸間業を除く）」の民営事業所で働く人の数。",
  "note": "雇用者のいない個人経営の事業所は含まないため、一人や家族だけで営む事業所は数に入らない。働いている場所の都道府県で数える。",
  "unit": "人",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040102",
    "cdCat01": "691",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040102"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": ["prefecture", "city"],
  "years": {
    "from": 2024,
    "to": 2024
  },
  "yearFormat": "calendar",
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
    "isCalculated": false,
    "normalizationOptions": [
      {
        "denominator": {
          "kind": "population",
          "per": 100000
        },
        "unit": "人/10万人",
        "decimalPlaces": 1
      }
    ]
  },
  "isActive": true
};
