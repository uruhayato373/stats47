import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const agricultureForestryCorporateSales: MetricConfig = {
  "key": "agriculture-forestry-corporate-sales",
  "title": "農業・林業の法人の売上高",
  "description": "経済構造実態調査で、都道府県内にある法人の事業所のうち、産業大分類「農業、林業」の事業所の売上（収入）金額を合計した値。",
  "note": "金額は2024年の1年間の実績で、年の表示は調査した2025年。大企業など一部を除き推計値。個人経営の農家・林家の売上は含まないため、県の農業産出額とは一致しない。",
  "unit": "百万円",
  "category": "agriculture",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068497",
    "cdTab": "02",
    "cdCat01": "A",
    "displayName": "経済構造実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004068497"
  },
  "denominator": "none",
  "surveyId": "economic-structure-survey",
  "entities": [
    "prefecture"
  ],
  "years": {
    "from": 2025,
    "to": 2025
  },
  "yearFormat": "calendar",
  "visualization": {
    ...DEFAULT_METRIC_PRESENTATION,
    "colorScheme": "interpolateGreens",
    "colorSchemeType": "sequential",
  },
  "display": {
    "conversionFactor": 0.01,
    "decimalPlaces": 0,
    "displayUnit": "億円"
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
  "isActive": true,
};
