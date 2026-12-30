import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const professionalTechnicalServicesSales: MetricConfig = {
  "key": "professional-technical-services-sales",
  "title": "学術研究・専門技術サービス業の売上高",
  "description": "経済構造実態調査で、都道府県内にある事業所のうち、産業大分類「学術研究、専門・技術サービス業」の事業所の売上（収入）金額を合計した値。",
  "note": "金額は2024年の1年間の実績で、年の表示は調査した2025年。大企業など一部を除き推計値。個人経営の事業所を含む。研究機関だけでなく、経営コンサルタント業・純粋持株会社、広告業、土木建築サービス業なども含む。",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004071753",
    "cdTab": "02",
    "cdCat01": "L",
    "displayName": "経済構造実態調査",
    "url": "https://www.e-stat.go.jp/dbview?sid=0004071753"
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
    "colorScheme": "interpolateBlues",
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
