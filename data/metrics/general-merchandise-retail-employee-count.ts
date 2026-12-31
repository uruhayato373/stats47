import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const generalMerchandiseRetailEmployeeCount: MetricConfig = {
  "key": "general-merchandise-retail-employee-count",
  "title": "百貨店・スーパー・コンビニなど総合小売店で働く人の数",
  "description": "産業中分類「各種商品小売業」の民営事業所で働く人の数。",
  "note": "雇用者のいない個人経営の事業所は含まないため、一人や家族だけで営む事業所は数に入らない。働いている場所の都道府県で数える。この区分にはコンビニエンスストアや均一価格店も含まれる。",
  "unit": "人",
  "category": "commercial",
  "source": {
    "kind": "estat",
    "statsDataId": "0004040102",
    "cdCat01": "56",
    "displayName": "経済センサス-基礎調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004040102"
  },
  "denominator": "none",
  "surveyId": "economic-census-basic",
  "entities": [
    "prefecture"
  ],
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
