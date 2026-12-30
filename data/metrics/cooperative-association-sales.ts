import { DEFAULT_METRIC_PRESENTATION } from "./defaults/presentation";
import type { MetricConfig } from "../../packages/data-configs/src/types";

export const cooperativeAssociationSales: MetricConfig = {
  "key": "cooperative-association-sales",
  "title": "農協・漁協などの協同組合の売上高",
  "description": "経済構造実態調査で、都道府県内にある産業大分類「複合サービス事業」のうち、協同組合（他に分類されないもの）の法人の事業所の売上（収入）金額を合計した値。",
  "note": "金額は2024年の1年間の実績で、年の表示は調査した2025年。大企業など一部を除き推計値。郵便局は事業所ごとの売上を調べていないため含まない。金融や小売など別の産業に分類される事業所は対象外で、組合の収入全体ではない。",
  "unit": "百万円",
  "category": "economy",
  "source": {
    "kind": "estat",
    "statsDataId": "0004068497",
    "cdTab": "02",
    "cdCat01": "Q",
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
